<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\ManagementUserProduct;
use App\Models\Product;
use App\Models\PurchasedProduct;
use App\Models\RentalProduct;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SellerOrderTest extends TestCase
{
    use RefreshDatabase;

    private User $farmer;
    private User $dealer;
    private User $engineer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        foreach (['farmer', 'dealer', 'engineer'] as $role) {
            $this->$role = User::factory()->create(['username' => "The {$role}", 'phone_number' => '0988000000', 'first_name' => null, 'last_name' => null]);
            $this->$role->syncRoles($role);
        }
    }

    private function product(User $seller, string $type, int $price): Product
    {
        $category = Category::firstOrCreate(['name' => 'Equipment']);
        $product = Product::create([
            'category_id' => $category->category_id,
            'product_type' => $type,
            'name' => "Product at {$price}",
            'sku' => uniqid('SKU-', true),
            'stock_quantity' => 10,
        ]);
        ManagementUserProduct::create(['user_id' => $seller->user_id, 'product_id' => $product->product_id]);

        if ($type === 'purchased_product') {
            PurchasedProduct::create(['purchased_product_id' => $product->product_id, 'price' => $price, 'is_active' => true]);
        } else {
            (new RentalProduct)->forceFill([
                'rental_product_id' => $product->product_id,
                'hourly_rate' => 1,
                'daily_base_rate' => $price,
                'weekly_base_rate' => 1,
                'monthly_base_rate' => 1,
                'rent_product_status' => 'available',
            ])->save();
        }

        return $product;
    }

    private function common(string $addressType): array
    {
        return [
            'address_line1' => '123 Farm Road',
            'city' => 'Homs',
            'country' => 'Syria',
            'address_type' => $addressType,
            'payment_method' => 'cod',
            'payment_status' => 'pending',
            'amount' => 1,
            'transaction_id' => uniqid('TXN-', true),
        ];
    }

    private function buy(Product ...$products): int
    {
        Sanctum::actingAs($this->farmer, ['*']);

        return $this->postJson('/api/save-purchased-order', $this->common('shipping') + [
            'order_type' => 'purchased_order',
            'order_status' => 'pending',
            'shipping_fee' => 0,
            'cart' => array_map(fn ($product) => ['purchased_product_id' => $product->product_id, 'quantity' => 2], $products),
        ])->assertStatus(200)->json('id');
    }

    private function rent(Product $product): int
    {
        Sanctum::actingAs($this->farmer, ['*']);

        return $this->postJson('/api/save-rental-order', $this->common('pickup') + [
            'order_type' => 'rental_order',
            'rental_product_id' => $product->product_id,
            'days' => 3,
            'rental_status' => 'quote',
            'pickup_status' => 'pending',
            'dropoff_status' => 'pending',
        ])->assertStatus(200)->json('id');
    }

    private function move(User $seller, int $id, string $status)
    {
        Sanctum::actingAs($seller, ['*']);

        return $this->postJson("/api/update-seller-order/{$id}", ['status' => $status]);
    }

    private function rentStatus(Product $product): string
    {
        return RentalProduct::find($product->product_id)->rent_product_status;
    }

    public function test_saving_an_order_returns_its_real_id(): void
    {
        // On MySQL the id used to come back as 0.
        $this->assertDatabaseHas('orders', ['order_id' => $this->buy($this->product($this->dealer, 'purchased_product', 50))]);
        $this->assertDatabaseHas('orders', ['order_id' => $this->rent($this->product($this->dealer, 'rental_product', 50))]);
    }

    public function test_a_seller_sees_only_their_own_part_of_an_order(): void
    {
        $id = $this->buy($this->product($this->dealer, 'purchased_product', 50), $this->product($this->engineer, 'purchased_product', 7));
        $rentalId = $this->rent($this->product($this->dealer, 'rental_product', 100));

        Sanctum::actingAs($this->dealer, ['*']);
        $orders = $this->getJson('/api/get-seller-orders')->assertStatus(200)->assertJsonCount(2, 'data')->json('data');

        $this->assertSame([$rentalId, $id], array_column($orders, 'order_id'));
        $this->assertSame(3, (int) $orders[0]['rental_days']);
        $this->assertEquals(300, $orders[0]['total']);
        $this->assertSame(['confirmed', 'cancelled'], $orders[0]['next_statuses']);
        $this->assertCount(1, $orders[1]['items']);
        $this->assertEquals(100, $orders[1]['total']);
        $this->assertSame('0988000000', $orders[1]['customer']['phone_number']);
        $this->assertSame('123 Farm Road', $orders[1]['address']['address_line1']);

        Sanctum::actingAs($this->engineer, ['*']);
        $this->getJson('/api/get-seller-orders')->assertJsonCount(1, 'data')->assertJsonPath('data.0.items.0.name', 'Product at 7');
    }

    public function test_other_sellers_farmers_and_guests_have_no_access(): void
    {
        $this->getJson('/api/get-seller-orders')->assertStatus(401);

        $id = $this->buy($this->product($this->dealer, 'purchased_product', 50));
        $rentalId = $this->rent($this->product($this->dealer, 'rental_product', 50));

        $this->move($this->engineer, $id, 'processing')->assertStatus(404);
        $this->move($this->engineer, $rentalId, 'confirmed')->assertStatus(404);
        $this->move($this->farmer, $id, 'processing')->assertStatus(403);
        $this->getJson('/api/get-seller-orders')->assertStatus(403);
        $this->assertDatabaseHas('purchased_orders', ['purchased_order_id' => $id, 'order_status' => 'pending']);
    }

    public function test_the_order_follows_its_slowest_seller(): void
    {
        $id = $this->buy($this->product($this->dealer, 'purchased_product', 50), $this->product($this->engineer, 'purchased_product', 7));
        $status = fn (string $expected) => $this->assertDatabaseHas('purchased_orders', ['purchased_order_id' => $id, 'order_status' => $expected]);

        $this->move($this->dealer, $id, 'processing')->assertStatus(200)->assertJsonPath('data.status', 'processing');
        $this->move($this->dealer, $id, 'shipped')->assertStatus(200);
        $status('pending');

        $this->move($this->engineer, $id, 'processing')->assertStatus(200);
        $status('processing');

        $this->move($this->engineer, $id, 'shipped')->assertStatus(200);
        $this->move($this->engineer, $id, 'delivered')->assertStatus(200);
        $status('shipped');
        $this->assertDatabaseHas('payments', ['order_id' => $id, 'payment_status' => 'pending']);

        $this->move($this->dealer, $id, 'delivered')->assertStatus(200)->assertJsonPath('data.next_statuses', []);
        $status('delivered');
        $this->assertDatabaseHas('payments', ['order_id' => $id, 'payment_status' => 'completed']);
    }

    public function test_declining_returns_the_stock_and_lowers_the_amount_due(): void
    {
        $declined = $this->product($this->dealer, 'purchased_product', 50);
        $kept = $this->product($this->engineer, 'purchased_product', 7);
        $id = $this->buy($declined, $kept);

        $this->move($this->dealer, $id, 'cancelled')->assertStatus(200);

        $this->assertSame(10, (int) $declined->fresh()->stock_quantity);
        $this->assertSame(8, (int) $kept->fresh()->stock_quantity);
        $this->assertDatabaseHas('purchased_orders', ['purchased_order_id' => $id, 'order_status' => 'pending', 'grand_total' => 14]);
        $this->assertDatabaseHas('payments', ['order_id' => $id, 'amount' => 14]);

        $this->move($this->engineer, $id, 'cancelled')->assertStatus(200);
        $this->assertDatabaseHas('purchased_orders', ['purchased_order_id' => $id, 'order_status' => 'cancelled', 'grand_total' => 14]);
        $this->assertSame(10, (int) $kept->fresh()->stock_quantity);
    }

    public function test_steps_cannot_be_skipped_or_undone(): void
    {
        $id = $this->buy($this->product($this->dealer, 'purchased_product', 50));

        $this->move($this->dealer, $id, 'delivered')->assertStatus(422);
        $this->move($this->dealer, $id, 'nonsense')->assertStatus(422);
        $this->move($this->dealer, $id, 'cancelled')->assertStatus(200);
        $this->move($this->dealer, $id, 'processing')->assertStatus(422);
    }

    public function test_a_rental_holds_the_equipment_until_it_is_returned(): void
    {
        $tractor = $this->product($this->dealer, 'rental_product', 100);
        $first = $this->rent($tractor);
        $second = $this->rent($tractor);

        $this->move($this->dealer, $first, 'confirmed')->assertStatus(200);
        $this->assertSame('rented', $this->rentStatus($tractor));
        $this->move($this->dealer, $second, 'confirmed')->assertStatus(422);

        $this->move($this->dealer, $first, 'active')->assertStatus(200);
        $this->assertDatabaseHas('rental_orders', ['rental_order_id' => $first, 'pickup_status' => 'completed']);
        $this->assertDatabaseHas('payments', ['order_id' => $first, 'payment_status' => 'completed']);

        $this->move($this->dealer, $first, 'completed')->assertStatus(200);
        $this->assertSame('available', $this->rentStatus($tractor));

        $this->move($this->dealer, $second, 'confirmed')->assertStatus(200);
        $this->move($this->dealer, $second, 'cancelled')->assertStatus(200);
        $this->assertSame('available', $this->rentStatus($tractor));
    }

    public function test_a_product_with_orders_cannot_be_deleted(): void
    {
        $product = $this->product($this->dealer, 'purchased_product', 50);
        $tractor = $this->product($this->dealer, 'rental_product', 50);
        $id = $this->buy($product);
        $this->rent($tractor);

        Sanctum::actingAs($this->dealer, ['*']);
        $this->deleteJson("/api/delete-dealer-product/{$product->product_id}")->assertStatus(422);
        $this->deleteJson("/api/delete-dealer-product/{$tractor->product_id}")->assertStatus(422);
        $this->assertDatabaseHas('purchased_order_items', ['purchased_order_id' => $id]);
    }

    public function test_an_admin_update_leaves_declined_items_declined(): void
    {
        $declined = $this->product($this->dealer, 'purchased_product', 50);
        $id = $this->buy($declined, $this->product($this->engineer, 'purchased_product', 7));
        $this->move($this->dealer, $id, 'cancelled')->assertStatus(200);

        $admin = User::factory()->create();
        $admin->syncRoles('admin');
        Sanctum::actingAs($admin, ['*']);
        $this->putJson("/api/orders/{$id}", ['order_type' => 'purchased_order', 'payment_method' => 'cod', 'payment_status' => 'pending', 'order_status' => 'shipped'])->assertStatus(200);

        $this->assertDatabaseHas('purchased_orders', ['purchased_order_id' => $id, 'order_status' => 'shipped', 'grand_total' => 14]);
        $this->assertDatabaseHas('purchased_order_items', ['purchased_product_id' => $declined->product_id, 'status' => 'cancelled']);
        $this->assertSame(10, (int) $declined->fresh()->stock_quantity);
    }

    public function test_a_farmer_can_rate_what_they_received(): void
    {
        $pump = $this->product($this->dealer, 'purchased_product', 50);
        $tractor = $this->product($this->dealer, 'rental_product', 50);
        $order = $this->buy($pump);
        $rental = $this->rent($tractor);
        $rate = fn (Product $product, int $rating) => $this->postJson("/api/products/{$product->product_id}/review", ['rating' => $rating, 'comment' => 'Works']);

        $rate($pump, 5)->assertStatus(422);

        foreach (['processing', 'shipped', 'delivered'] as $status) $this->move($this->dealer, $order, $status)->assertStatus(200);
        foreach (['confirmed', 'active', 'completed'] as $status) $this->move($this->dealer, $rental, $status)->assertStatus(200);

        Sanctum::actingAs($this->farmer, ['*']);
        $rate($pump, 2)->assertStatus(200);
        $rate($pump, 4)->assertStatus(200); // replaces the first
        $rate($tractor, 5)->assertStatus(200);
        $this->assertDatabaseHas('products', ['product_id' => $pump->product_id, 'average_rating' => 4, 'total_reviews' => 1]);

        Sanctum::actingAs($this->dealer, ['*']);
        $this->getJson('/api/get-seller-reviews')->assertJsonCount(2, 'data')->assertJsonPath('data.0.farmer', 'The farmer');

        // A seller cannot set their own rating
        $this->putJson("/api/update-dealer-product/{$pump->product_id}", [
            'category_id' => $pump->category_id, 'product_type' => 'purchased_product', 'name' => 'Pump', 'sku' => $pump->sku,
            'price' => 1, 'is_active' => true, 'average_rating' => 5, 'total_reviews' => 900,
        ])->assertStatus(200);
        $this->assertDatabaseHas('products', ['product_id' => $pump->product_id, 'average_rating' => 4, 'total_reviews' => 1]);

        Sanctum::actingAs($this->engineer, ['*']);
        $this->getJson('/api/get-seller-reviews')->assertJsonCount(0, 'data');
    }
}
