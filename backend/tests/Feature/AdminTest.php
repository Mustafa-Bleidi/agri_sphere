<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\ManagementUserProduct;
use App\Models\Product;
use App\Models\PurchasedProduct;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function user(string $role): User
    {
        $user = User::factory()->create(['password' => bcrypt('secret-password')]);
        $user->syncRoles($role);

        return $user;
    }

    private function as(User $user): self
    {
        Sanctum::actingAs($user, ['*']);

        return $this;
    }

    private function product(User $seller): Product
    {
        $product = Product::create([
            'category_id' => Category::firstOrCreate(['name' => 'Equipment'])->category_id,
            'brand_id' => Brand::firstOrCreate(['name' => 'Acme'])->brand_id,
            'product_type' => 'purchased_product',
            'name' => 'Pump',
            'sku' => uniqid(),
        ]);
        PurchasedProduct::create(['purchased_product_id' => $product->product_id, 'price' => 5, 'is_active' => true]);
        ManagementUserProduct::create(['user_id' => $seller->user_id, 'product_id' => $product->product_id]);

        return $product;
    }

    private function order(User $farmer, Product $product)
    {
        return $this->as($farmer)->postJson('/api/save-purchased-order', [
            'order_type' => 'purchased_order', 'order_status' => 'pending', 'shipping_fee' => 0,
            'address_line1' => 'a', 'city' => 'b', 'country' => 'c', 'address_type' => 'shipping',
            'payment_method' => 'cod', 'payment_status' => 'pending', 'amount' => 1, 'transaction_id' => uniqid(),
            'cart' => [['purchased_product_id' => $product->product_id, 'quantity' => 1]],
        ]);
    }

    private function fields(User $user, string $role): array
    {
        return ['username' => $user->username, 'email' => $user->email, 'roles' => [$role]];
    }

    public function test_an_admin_can_change_the_role_of_a_user(): void
    {
        $farmer = $this->user('farmer');

        $this->as($this->user('admin'))->putJson("/api/users/{$farmer->user_id}", $this->fields($farmer, 'dealer'))
            ->assertStatus(200)
            ->assertJsonPath('data.roles.0.name', 'dealer');
        $this->getJson('/api/users')->assertStatus(200)->assertJsonPath('data.1.roles.0.name', 'dealer');
    }

    public function test_only_a_superadmin_manages_administrators(): void
    {
        $admin = $this->user('admin');
        $other = $this->user('admin');
        $farmer = $this->user('farmer');

        $this->as($admin)->putJson("/api/users/{$farmer->user_id}", $this->fields($farmer, 'superadmin'))->assertStatus(403);
        $this->putJson("/api/users/{$admin->user_id}", $this->fields($admin, 'farmer'))->assertStatus(403);
        $this->postJson("/api/users/{$other->user_id}/suspend", ['suspended' => true])->assertStatus(403);
        $this->deleteJson("/api/users/{$other->user_id}")->assertStatus(403);
        $this->getJson('/api/roles')->assertStatus(403);

        $this->as($this->user('superadmin'))->putJson("/api/users/{$farmer->user_id}", $this->fields($farmer, 'admin'))->assertStatus(200);
        $this->as($this->user('dealer'))->getJson('/api/users')->assertStatus(401);
    }

    public function test_a_suspended_user_is_signed_out_and_their_products_are_hidden(): void
    {
        $dealer = $this->user('dealer');
        $product = $this->product($dealer);
        $login = function () use ($dealer) {
            $this->app['auth']->shouldUse('web'); // undo Sanctum::actingAs, a real login has no user yet

            return $this->postJson('/api/login', ['email' => $dealer->email, 'password' => 'secret-password']);
        };
        $login()->assertStatus(200);

        $admin = $this->user('admin');
        $this->as($admin)->postJson("/api/users/{$dealer->user_id}/suspend", ['suspended' => true])->assertStatus(200);
        $this->assertDatabaseCount('personal_access_tokens', 0);
        $login()->assertStatus(403);
        $this->getJson('/api/get-purhcased-products')->assertJsonCount(0, 'data');
        $this->order($this->user('farmer'), $product)->assertStatus(422);

        $this->as($admin)->postJson("/api/users/{$dealer->user_id}/suspend", ['suspended' => false])->assertStatus(200);
        $login()->assertStatus(200);
        $this->getJson('/api/get-purhcased-products')->assertJsonCount(1, 'data');
    }

    public function test_deleting_never_takes_orders_or_products_along(): void
    {
        $product = $this->product($this->user('dealer'));
        $farmer = $this->user('farmer');
        $unused = $this->user('farmer');
        $this->order($farmer, $product)->assertStatus(200);
        $empty = Category::create(['name' => 'Empty']);

        $this->as($this->user('admin'))->deleteJson("/api/categories/{$product->category_id}")->assertStatus(422);
        $this->deleteJson("/api/brands/{$product->brand_id}")->assertStatus(422);
        $this->deleteJson("/api/users/{$farmer->user_id}")->assertStatus(422);
        $this->assertDatabaseCount('purchased_order_items', 1);

        $this->deleteJson("/api/categories/{$empty->category_id}")->assertStatus(200);
        $this->deleteJson("/api/users/{$unused->user_id}")->assertStatus(200);
    }

    public function test_every_order_is_listed_once(): void
    {
        $product = $this->product($this->user('dealer'));
        $farmer = $this->user('farmer');
        $this->order($farmer, $product);
        $this->order($farmer, $product);

        $this->as($this->user('admin'))->getJson('/api/orders')
            ->assertStatus(200)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.email', $farmer->email)
            ->assertJsonPath('data.0.order_status', 'pending');
    }

    public function test_the_command_creates_an_admin_who_can_log_in(): void
    {
        $this->artisan('admin:create', ['email' => 'boss@example.com'])->expectsQuestion('Password (at least 12 characters)', 'short')->assertFailed();
        $this->artisan('admin:create', ['email' => 'boss@example.com'])->expectsQuestion('Password (at least 12 characters)', 'a-long-password')->assertSuccessful();

        $this->postJson('/api/login', ['email' => 'boss@example.com', 'password' => 'a-long-password'])->assertStatus(200)->assertJsonPath('roles.0.name', 'superadmin');
    }
}
