<?php

namespace Tests\Feature;

use App\Models\Address;
use App\Models\Category;
use App\Models\Product;
use App\Models\PurchasedOrder;
use App\Models\PurchasedProduct;
use App\Models\RentalProduct;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FarmerOrderTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function makePurchasableProduct(): Product
    {
        $category = Category::create(['name' => 'Medicine', 'is_active' => true]);

        $product = Product::create([
            'category_id' => $category->category_id,
            'product_type' => 'purchased_product',
            'name' => 'Fertilizer',
            'sku' => 'SKU-TEST-PRODUCT-'.uniqid(),
            'stock_quantity' => 100,
        ]);

        PurchasedProduct::create([
            'purchased_product_id' => $product->product_id,
            'product_type' => 'purchased_product',
            'price' => 50,
            'is_active' => true,
        ]);

        return $product;
    }

    private function purchaseOrderPayload(Product $product, string $transactionId): array
    {
        return [
            'order_type' => 'purchased_order',
            'discount_amount' => 0,
            'address_line1' => '123 Farm Road',
            'city' => 'Damascus',
            'country' => 'Syria',
            'address_type' => 'shipping',
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'amount' => 100,
            'transaction_id' => $transactionId,
            'subtotal' => 100,
            'grand_total' => 100,
            'order_status' => 'pending',
            'shipping_fee' => 0,
            'cart' => [
                ['purchased_product_id' => $product->product_id, 'name' => $product->name, 'quantity' => 2, 'price' => 50],
            ],
        ];
    }

    public function test_a_farmer_can_place_a_purchased_order(): void
    {
        $farmer = User::factory()->create();
        $farmer->syncRoles('farmer');
        Sanctum::actingAs($farmer, ['*']);

        $product = $this->makePurchasableProduct();

        $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))
            ->assertStatus(200);

        $this->getJson('/api/get-orders')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');
    }

    public function test_placing_a_second_order_does_not_duplicate_earlier_orders_in_the_list(): void
    {
        // Regression test: get-orders used to join the addresses table on
        // user_id alone, so every new address (one gets created per order)
        // multiplied every one of the farmer's past orders in the result.
        $farmer = User::factory()->create();
        $farmer->syncRoles('farmer');
        Sanctum::actingAs($farmer, ['*']);

        $product = $this->makePurchasableProduct();

        $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))
            ->assertStatus(200);
        $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-2'))
            ->assertStatus(200);

        $this->getJson('/api/get-orders')
            ->assertStatus(200)
            ->assertJsonCount(2, 'data');
    }

    private function actingAsRole(string $role): User
    {
        $user = User::factory()->create();
        $user->syncRoles($role);
        Sanctum::actingAs($user, ['*']);

        return $user;
    }

    private function makeRentalProduct(string $status = 'available'): Product
    {
        $category = Category::create(['name' => 'Equipment', 'is_active' => true]);

        $product = Product::create([
            'category_id' => $category->category_id,
            'product_type' => 'rental_product',
            'name' => 'Tractor',
            'sku' => 'SKU-TEST-RENTAL-'.uniqid(),
        ]);

        // Not mass assignable in full, so set the attributes one by one.
        (new RentalProduct)->forceFill([
            'rental_product_id' => $product->product_id,
            'product_type' => 'rental_product',
            'hourly_rate' => 10,
            'daily_base_rate' => 100,
            'weekly_base_rate' => 600,
            'monthly_base_rate' => 2000,
            'transmission' => 'manual',
            'fuel_type' => 'diesel',
            'rent_product_status' => $status,
        ])->save();

        return $product;
    }

    private function rentalOrderPayload(Product $product, array $overrides = []): array
    {
        return array_merge([
            'order_type' => 'rental_order',
            'rental_product_id' => $product->product_id,
            'days' => 3,
            'address_line1' => '1 Pickup Road',
            'city' => 'Homs',
            'country' => 'Syria',
            'address_type' => 'pickup',
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'amount' => 300,
            'transaction_id' => 'TEST-RENT-'.uniqid(),
            'rental_status' => 'quote',
            'pickup_status' => 'pending',
            'dropoff_status' => 'pending',
        ], $overrides);
    }

    public function test_order_prices_and_payment_status_are_decided_by_the_server(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();

        $payload = $this->purchaseOrderPayload($product, 'TEST-TXN-1');
        $payload['cart'][0]['price'] = 1;
        $payload['cart'][0]['name'] = 'Renamed';
        $payload = array_merge($payload, ['amount' => 1, 'subtotal' => 1, 'grand_total' => 1, 'payment_status' => 'completed', 'order_status' => 'delivered']);

        $id = $this->postJson('/api/save-purchased-order', $payload)->assertStatus(200)->json('id');

        $this->assertDatabaseHas('purchased_orders', ['purchased_order_id' => $id, 'subtotal' => 100, 'grand_total' => 100, 'order_status' => 'pending']);
        $this->assertDatabaseHas('purchased_order_items', ['purchased_order_id' => $id, 'name' => 'Fertilizer', 'price' => 100, 'price_per_unit' => 50]);
        $this->assertDatabaseHas('payments', ['order_id' => $id, 'amount' => 100, 'payment_status' => 'pending', 'paid_at' => null]);
    }

    public function test_an_order_reduces_the_stock_and_cannot_exceed_it(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();

        $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))->assertStatus(200);
        $this->assertSame(98, (int) $product->fresh()->stock_quantity);

        $payload = $this->purchaseOrderPayload($product, 'TEST-TXN-2');
        $payload['cart'][0]['quantity'] = 60;
        $payload['cart'][] = $payload['cart'][0]; // 120 in total, over two lines

        $this->postJson('/api/save-purchased-order', $payload)->assertStatus(422)->assertJsonValidationErrors('cart');

        $this->assertSame(98, (int) $product->fresh()->stock_quantity);
        $this->assertDatabaseCount('orders', 1);
    }

    public function test_untracked_stock_has_no_limit(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();
        $product->update(['stock_quantity' => null]);

        $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))->assertStatus(200);
        $this->assertNull($product->fresh()->stock_quantity);
    }

    public function test_an_invalid_order_leaves_nothing_behind(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();

        $payload = $this->purchaseOrderPayload($product, 'TEST-TXN-1');
        $payload['cart'][0]['quantity'] = -3;
        $this->postJson('/api/save-purchased-order', $payload)->assertStatus(422);

        $payload = $this->purchaseOrderPayload($product, 'TEST-TXN-1');
        $payload['address_type'] = 'nonsense';
        $this->postJson('/api/save-purchased-order', $payload)->assertStatus(400);

        PurchasedProduct::find($product->product_id)->update(['is_active' => false]);
        $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))->assertStatus(422);

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('addresses', 0);
        $this->assertDatabaseCount('payments', 0);
    }

    public function test_a_farmer_cannot_read_another_farmers_order(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();
        $id = $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))->json('id');

        $this->getJson("/api/get-order-details/{$id}")->assertStatus(200)->assertJsonPath('data.shipping_address.address_line1', '123 Farm Road');

        $this->actingAsRole('farmer');
        $this->getJson("/api/get-order-details/{$id}")->assertStatus(404);
    }

    public function test_editing_the_profile_does_not_change_the_address_of_an_order(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();
        $id = $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))->json('id');

        $this->postJson('/api/update-profile', [
            'address_type' => 'user_address',
            'address_line1' => 'Home Street',
            'city' => 'Aleppo',
            'country' => 'Syria',
        ])->assertStatus(200);

        $this->getJson('/api/get-profile-details')->assertJsonPath('data.0.address_line1', 'Home Street');
        $this->getJson("/api/get-order-details/{$id}")->assertJsonPath('data.shipping_address.address_line1', '123 Farm Road');
    }

    public function test_the_migration_separates_existing_order_addresses(): void
    {
        $farmer = $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();
        $id = $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))->json('id');
        DB::table('addresses')->update(['address_type' => 'user_address']); // as it was saved before

        (require database_path('migrations/2026_12_30_120100_separate_order_addresses_from_profile_addresses.php'))->up();

        $order = PurchasedOrder::find($id);
        $this->assertSame('shipping', Address::find($order->shipping_address_id)->address_type);
        $this->assertSame(1, Address::where(['user_id' => $farmer->user_id, 'address_type' => 'user_address', 'address_line1' => '123 Farm Road'])->count());
    }

    public function test_a_rental_is_priced_by_its_days(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makeRentalProduct();

        $id = $this->postJson('/api/save-rental-order', $this->rentalOrderPayload($product, ['total_amount' => 1, 'amount' => 1, 'rental_status' => 'completed']))
            ->assertStatus(200)
            ->json('id');

        $this->assertDatabaseHas('rental_orders', ['rental_order_id' => $id, 'rental_days' => 3, 'total_amount' => 300, 'rental_status' => 'quote']);
        $this->assertDatabaseHas('payments', ['order_id' => $id, 'amount' => 300]);
        $this->getJson("/api/get-order-details/{$id}")->assertJsonPath('data.pickup_address.address_line1', '1 Pickup Road');
    }

    public function test_unavailable_equipment_cannot_be_rented(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makeRentalProduct('maintenance');

        $this->postJson('/api/save-rental-order', $this->rentalOrderPayload($product))->assertStatus(422);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_cancelling_an_order_returns_its_stock_once(): void
    {
        $this->actingAsRole('farmer');
        $product = $this->makePurchasableProduct();
        $id = $this->postJson('/api/save-purchased-order', $this->purchaseOrderPayload($product, 'TEST-TXN-1'))->json('id');

        $this->actingAsRole('admin');
        $update = fn (string $status) => $this->putJson("/api/orders/{$id}", [
            'order_type' => 'purchased_order',
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'order_status' => $status,
        ])->assertStatus(200);

        $update('cancelled');
        $update('cancelled');
        $this->assertSame(100, (int) $product->fresh()->stock_quantity);

        $update('processing');
        $this->assertSame(98, (int) $product->fresh()->stock_quantity);
    }
}
