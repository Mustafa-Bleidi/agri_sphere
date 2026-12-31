<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ConsultationTest extends TestCase
{
    use RefreshDatabase;

    private User $farmer;
    private User $engineer;
    private User $other;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->farmer = $this->user('farmer');
        $this->engineer = $this->user('engineer');
        $this->other = $this->user('engineer');
    }

    private function user(string $role): User
    {
        $user = User::factory()->create(['username' => "A {$role}", 'first_name' => null, 'last_name' => null]);
        $user->syncRoles($role);

        return $user;
    }

    private function as(User $user): self
    {
        Sanctum::actingAs($user, ['*']);

        return $this;
    }

    private function ask(array $data = []): int
    {
        return $this->as($this->farmer)
            ->postJson('/api/consultations', $data + ['type' => 'question', 'topic' => 'Yellow leaves', 'content' => 'My wheat has yellow leaves.'])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'pending')
            ->json('data.consultation_id');
    }

    private function accepted(): int
    {
        $id = $this->ask();
        $this->as($this->engineer)->postJson("/api/consultations/{$id}/accept")->assertStatus(200)->assertJsonPath('data.engineer', 'A engineer');

        return $id;
    }

    public function test_an_open_request_goes_to_every_engineer_until_one_accepts_it(): void
    {
        $id = $this->ask();

        $this->as($this->engineer)->getJson('/api/consultations')->assertJsonCount(1, 'data')->assertJsonPath('data.0.farmer', 'A farmer');
        $this->as($this->other)->getJson('/api/consultations')->assertJsonCount(1, 'data');

        $this->as($this->engineer)->postJson("/api/consultations/{$id}/accept")->assertStatus(200);
        $this->as($this->other)->postJson("/api/consultations/{$id}/accept")->assertStatus(422);
        $this->getJson('/api/consultations')->assertJsonCount(0, 'data');
        $this->as($this->user('farmer'))->getJson('/api/consultations')->assertJsonCount(0, 'data');
    }

    public function test_the_two_sides_can_talk(): void
    {
        $id = $this->accepted();
        $this->postJson("/api/consultations/{$id}/messages", ['body' => 'How often do you water?'])->assertStatus(200)->assertJsonPath('data.mine', true);

        $this->as($this->farmer)->getJson('/api/consultations')->assertJsonPath('data.0.unread_count', 1);
        $this->getJson("/api/consultations/{$id}/messages")->assertJsonCount(1, 'data')->assertJsonPath('data.0.mine', false);
        $this->getJson('/api/consultations')->assertJsonPath('data.0.unread_count', 0);

        $this->postJson("/api/consultations/{$id}/messages", ['body' => 'Every day'])->assertStatus(200);
        $this->as($this->engineer)->getJson('/api/consultations')->assertJsonPath('data.0.unread_count', 1);
    }

    public function test_nobody_else_can_read_or_change_a_consultation(): void
    {
        $id = $this->accepted();

        foreach ([$this->other, $this->user('farmer')] as $stranger) {
            $this->as($stranger)->getJson("/api/consultations/{$id}/messages")->assertStatus(404);
            $this->postJson("/api/consultations/{$id}/messages", ['body' => 'Hi'])->assertStatus(404);
            $this->postJson("/api/consultations/{$id}/close")->assertStatus(404);
        }

        $this->as($this->user('farmer'))->postJson("/api/consultations/{$id}/review", ['rating' => 1])->assertStatus(404);
        $this->as($this->user('dealer'))->getJson('/api/consultations')->assertStatus(403);
        $this->as($this->farmer)->postJson("/api/consultations/{$id}/accept")->assertStatus(401);
    }

    public function test_a_closed_consultation_takes_a_rating_but_no_messages(): void
    {
        $id = $this->accepted();
        $this->as($this->farmer)->postJson("/api/consultations/{$id}/review", ['rating' => 5])->assertStatus(422);
        $this->postJson("/api/consultations/{$id}/close")->assertStatus(200)->assertJsonPath('data.status', 'closed');
        $this->postJson("/api/consultations/{$id}/messages", ['body' => 'One more thing'])->assertStatus(422);

        $this->postJson("/api/consultations/{$id}/review", ['rating' => 6])->assertStatus(422);
        $this->postJson("/api/consultations/{$id}/review", ['rating' => 4, 'comment' => 'Helpful'])->assertStatus(200);

        $this->as($this->engineer)->getJson('/api/get-seller-reviews')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.type', 'consultation')
            ->assertJsonPath('data.0.rating', 4)
            ->assertJsonPath('data.0.comment', 'Helpful');
        $this->as($this->other)->getJson('/api/get-seller-reviews')->assertJsonCount(0, 'data');
    }

    public function test_a_withdrawn_request_leaves_the_queue(): void
    {
        $id = $this->ask();
        $this->postJson("/api/consultations/{$id}/close")->assertStatus(200);

        $this->as($this->engineer)->getJson('/api/consultations')->assertJsonCount(0, 'data');
        $this->postJson("/api/consultations/{$id}/accept")->assertStatus(422);
        $this->as($this->farmer)->postJson("/api/consultations/{$id}/review", ['rating' => 5])->assertStatus(422);
    }

    public function test_a_pest_report_can_have_a_photo(): void
    {
        $publicPath = sys_get_temp_dir().'/'.uniqid('agrisphere-public-');
        $this->app->usePublicPath($publicPath);

        $url = $this->as($this->farmer)->post('/api/consultations', [
            'type' => 'pest', 'topic' => 'White insects', 'content' => 'On my cucumbers', 'image' => UploadedFile::fake()->image('pest.jpg', 1600, 900),
        ], ['Accept' => 'application/json'])->assertStatus(200)->json('data.image_url');

        $this->assertSame(1200, getimagesize($publicPath.'/uploads/consultations/'.basename($url))[0]);
        File::deleteDirectory($publicPath);
    }
}
