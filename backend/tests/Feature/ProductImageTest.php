<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProductImageTest extends TestCase
{
    use RefreshDatabase;

    private string $publicPath;
    private Category $category;
    private Product $product;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        // Keep the uploaded files out of the project
        $this->publicPath = sys_get_temp_dir().'/'.uniqid('agrisphere-public-');
        $this->app->usePublicPath($this->publicPath);

        $dealer = User::factory()->create();
        $dealer->syncRoles('dealer');
        Sanctum::actingAs($dealer, ['*']);

        $this->category = Category::create(['name' => 'Equipment']);
        $id = $this->postJson('/api/save-dealer-product', $this->details())->assertStatus(200)->json('product.product_id');
        $this->product = Product::find($id);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->publicPath);
        parent::tearDown();
    }

    private function details(): array
    {
        return ['category_id' => $this->category->category_id, 'product_type' => 'purchased_product', 'name' => 'Pump', 'sku' => 'PUMP-1', 'price' => 50, 'is_active' => true];
    }

    private function upload(array $data = [], ?UploadedFile $file = null)
    {
        return $this->post('/api/save-product-image', $data + [
            'product_id' => $this->product->product_id,
            'image' => $file ?? UploadedFile::fake()->image('photo.jpg', 1600, 1200),
        ], ['Accept' => 'application/json']);
    }

    private function files(): array
    {
        return array_map(fn ($file) => $file->getFilename(), File::allFiles($this->publicPath.'/uploads/products'));
    }

    public function test_the_first_photo_is_resized_and_shown_in_the_marketplace(): void
    {
        $name = $this->upload()->assertStatus(200)->json('data.image');

        $this->assertSame(1200, getimagesize("{$this->publicPath}/uploads/products/large/{$name}")[0]);
        $this->assertSame([400, 460], array_slice(getimagesize("{$this->publicPath}/uploads/products/small/{$name}"), 0, 2));
        // A full address: the frontend runs on another domain
        $this->getJson('/api/get-purhcased-products')->assertJsonPath('data.0.image_url', url("/uploads/products/small/{$name}"));
    }

    public function test_replacing_a_photo_removes_the_old_one(): void
    {
        $old = $this->upload()->json('data.image');
        $new = $this->upload(['replace' => 1])->assertStatus(200)->json('data.image');

        $this->assertNotSame($old, $new);
        $this->assertSame($new, $this->product->fresh()->image);
        $this->assertSame([$new], $this->product->productImages()->pluck('image')->all());
        $this->assertSame([$new, $new], $this->files());
    }

    public function test_deleting_the_main_photo_falls_back_to_the_next_one(): void
    {
        $first = $this->upload()->json('data');
        $second = $this->upload()->json('data');
        $this->assertSame($first['image'], $this->product->fresh()->image);

        $this->deleteJson('/api/delete-product-image/'.$first['product_image_id'])->assertStatus(200);
        $this->assertSame($second['image'], $this->product->fresh()->image);

        $this->deleteJson('/api/delete-product-image/'.$second['product_image_id'])->assertStatus(200);
        $this->assertNull($this->product->fresh()->image);
        $this->assertSame([], $this->files());
    }

    public function test_editing_a_product_keeps_its_photo(): void
    {
        $name = $this->upload()->json('data.image');

        $this->putJson("/api/update-dealer-product/{$this->product->product_id}", ['price' => 60] + $this->details())->assertStatus(200);

        $this->assertSame($name, $this->product->fresh()->image);
    }

    public function test_deleting_a_product_deletes_its_files(): void
    {
        $this->upload();
        $this->deleteJson("/api/delete-dealer-product/{$this->product->product_id}")->assertStatus(200);
        $this->assertSame([], $this->files());
    }

    public function test_only_images_of_the_sellers_own_products_are_accepted(): void
    {
        $this->upload(file: UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'))->assertStatus(400);

        $engineer = User::factory()->create();
        $engineer->syncRoles('engineer');
        Sanctum::actingAs($engineer, ['*']);
        $this->upload()->assertStatus(404);
        $this->assertDatabaseCount('product_images', 0);
    }
}
