<?php

namespace App\Services;

use App\Models\ManagementUserProduct;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PurchasedOrder;
use App\Models\PurchasedOrderItem;
use App\Models\RentalOrder;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Orders as an engineer or dealer sees them: only their own products, whatever
 * else the farmer ordered from other sellers at the same time.
 */
class SellerOrderService
{
    // What a seller may do next. Statuses that are not listed are final.
    private const NEXT_PURCHASE_STATUSES = [
        'pending' => ['processing', 'cancelled'],
        'processing' => ['shipped', 'cancelled'],
        'shipped' => ['delivered'],
    ];

    private const NEXT_RENTAL_STATUSES = [
        'quote' => ['confirmed', 'cancelled'],
        'confirmed' => ['active', 'cancelled'],
        'active' => ['completed'],
    ];

    // This method will return the seller's orders, newest first
    public static function listFor(User $seller)
    {
        $purchases = self::itemsOf($seller)
            ->with(['purchasedOrder.order.user', 'purchasedOrder.order.payments', 'purchasedOrder.shippingAddress'])
            ->get()
            ->groupBy('purchased_order_id')
            ->map(fn ($items) => self::presentPurchase($items));

        $rentals = self::rentalsOf($seller)
            ->with(['order.user', 'order.payments', 'pickupAddress', 'rentalProduct.product'])
            ->get()
            ->map(fn ($rental) => self::presentRental($rental));

        return $purchases->values()->concat($rentals)->sortByDesc('order_id')->values();
    }

    // This method will update the seller's part of an order. Returns null when the
    // order does not exist or has nothing from this seller.
    public static function updateStatus(User $seller, string $id, string $status)
    {
        return DB::transaction(function () use ($seller, $id, $status) {
            // Two sellers can work on the same order at the same time
            $order = Order::lockForUpdate()->find($id);

            if ( $order == null ) return null;

            return $order->order_type == 'rental_order'
                ? self::updateRental($seller, $order, $status)
                : self::updatePurchase($seller, $order, $status);
        });
    }


    // ========================= Private Static Methods =========================

    private static function updatePurchase(User $seller, Order $order, string $status)
    {
        $items = self::itemsOf($seller)->where('purchased_order_id', $order->order_id)->get();

        if ( $items->isEmpty() ) return null;

        self::checkTransition(self::NEXT_PURCHASE_STATUSES, OrderService::statusOfItems($items), $status);

        OrderService::setItemsStatus($items->where('status', '!=', 'cancelled'), $status);

        $purchasedOrder = PurchasedOrder::find($order->order_id);
        OrderService::refreshPurchasedOrder($purchasedOrder);

        if ( $purchasedOrder->order_status == 'delivered' ) self::collectCash($order);

        return self::presentPurchase($items->fresh());
    }

    private static function updateRental(User $seller, Order $order, string $status)
    {
        $rental = self::rentalsOf($seller)->find($order->order_id);

        if ( $rental == null ) return null;

        self::checkTransition(self::NEXT_RENTAL_STATUSES, $rental->rental_status, $status);

        if ( $status == 'active' ) {
            $rental->pickup_status = 'completed';
            self::collectCash($order);
        }

        if ( $status == 'completed' ) $rental->dropoff_status = 'completed';

        OrderService::setRentalStatus($rental, $status);

        return self::presentRental($rental->fresh());
    }

    private static function checkTransition(array $transitions, string $from, string $to)
    {
        if ( !in_array($to, $transitions[$from] ?? []) ) {
            throw ValidationException::withMessages([
                'status' => "This order is \"{$from}\" now, so it cannot be changed to \"{$to}\". Refresh the page and try again.",
            ]);
        }
    }

    // Cash on delivery is paid when the farmer receives the goods
    private static function collectCash(Order $order)
    {
        Payment::where(['order_id' => $order->order_id, 'payment_method' => 'cod', 'payment_status' => 'pending'])
            ->update(['payment_status' => 'completed', 'paid_at' => Carbon::now()]);
    }

    private static function itemsOf(User $seller)
    {
        return PurchasedOrderItem::whereIn('purchased_product_id', self::productIdsOf($seller));
    }

    private static function rentalsOf(User $seller)
    {
        return RentalOrder::whereIn('rental_product_id', self::productIdsOf($seller));
    }

    private static function productIdsOf(User $seller)
    {
        return ManagementUserProduct::where('user_id', $seller->user_id)->select('product_id');
    }

    private static function presentPurchase($items)
    {
        $purchasedOrder = $items->first()->purchasedOrder;
        $status = OrderService::statusOfItems($items);
        $active = $items->where('status', '!=', 'cancelled');

        return self::present($purchasedOrder->order, $purchasedOrder->shippingAddress, [
            'status' => $status,
            'next_statuses' => self::NEXT_PURCHASE_STATUSES[$status] ?? [],
            'items' => $items->map(fn ($item) => [
                'id' => $item->purchased_order_item_id,
                'name' => $item->name,
                'quantity' => $item->quantity,
                'price' => $item->price,
            ])->values(),
            'rental_days' => null,
            'total' => ($active->isEmpty() ? $items : $active)->sum('price'),
        ]);
    }

    private static function presentRental(RentalOrder $rental)
    {
        return self::present($rental->order, $rental->pickupAddress, [
            'status' => $rental->rental_status,
            'next_statuses' => self::NEXT_RENTAL_STATUSES[$rental->rental_status] ?? [],
            'items' => [[
                'id' => $rental->rental_order_id,
                'name' => $rental->rentalProduct->product->name,
                'quantity' => 1,
                'price' => $rental->total_amount,
            ]],
            'rental_days' => $rental->rental_days,
            'total' => $rental->total_amount,
        ]);
    }

    private static function present(Order $order, $address, array $details)
    {
        $user = $order->user;
        $payment = $order->payments->first();

        return array_merge([
            'order_id' => $order->order_id,
            'order_type' => $order->order_type,
            'created_at' => $order->created_at,
            'customer' => [
                'name' => trim("{$user->first_name} {$user->last_name}") ?: $user->username,
                'phone_number' => $user->phone_number,
                'email' => $user->email,
            ],
            'address' => $address?->only(['address_line1', 'address_line2', 'city', 'state', 'country', 'postal_code']),
            'payment_method' => $payment?->payment_method,
            'payment_status' => $payment?->payment_status,
        ], $details);
    }
}
