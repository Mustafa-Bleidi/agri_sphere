<?php

namespace App\Services;

use App\Http\Requests\order\purchasedOrder\StorePurchasedOrderRequest;
use App\Http\Requests\order\rentalOrder\StoreRentalOrderRequest;
use App\Http\Requests\order\StoreOrderRequest;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\PurchasedOrder;
use App\Models\PurchasedOrderItem;
use App\Models\RentalOrder;
use App\Models\RentalProduct;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class OrderService
{
    // Define allowed order types in a constant
    private static $allowedOrderTypes = [
        'purchased_order',
        'rental_order',
    ];

    // Define allowed payment status in a constant
    private static $allowedPaymentStatus = [
        'pending',
        'completed',
        'failed',
        'refunded',
    ];

    // Define allowed order status in a constant
    private static $allowedOrderStatus = [
        'pending',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
    ];

    // Define allowed rent status in a constant
    private static $allowedRentStatus = [
        'quote',
        'confirmed',
        'active',
        'completed',
        'cancelled',
        'no_show',
    ];

    // Define allowed pick up status in a constant
    private static $allowedPickupStatus = [
        'pending',
        'customer_present',
        'vehicle_ready',
        'completed',
    ];

    // Define allowed drop off status in a constant
    private static $allowedDropoffStatus = [
        'pending',
        'vehicle_returned',
        'inspection_pending',
        'completed',
    ];

    // This method will return all of the orders
    public static function showAllOrders() {
        $orders = DB::table('users as U')
            ->join('addresses as A', 'U.user_id', '=', 'A.user_id')
            ->join('orders as O', 'U.user_id', '=', 'O.user_id')
            ->join('payments as P', 'O.order_id', '=', 'P.order_id')
            ->select(
                'U.username', 
                'U.email', 
                'U.first_name', 
                'U.last_name', 
                'U.phone_number', 
                'A.*', 
                'O.*', 
                'P.*'
            )
            ->get();

        return $orders;
    }

    // This method will return all of the orders
    public static function showAllUserOrders(string $user_id) {
        $orders = DB::table('orders as O')
            ->join('payments as P', 'O.order_id', '=', 'P.order_id')
            ->leftJoin('purchased_orders as PO', 'O.order_id', '=', 'PO.purchased_order_id')
            ->leftJoin('rental_orders as RO', 'O.order_id', '=', 'RO.rental_order_id')
            ->select(
                'O.*',
                'P.payment_method',
                'P.payment_status',
                'P.amount',
                'P.transaction_id',
                'P.paid_at',
                'PO.order_status',
                'PO.grand_total',
                'RO.rental_status',
                'RO.pickup_status',
                'RO.dropoff_status',
                'RO.total_amount as rental_total_amount'
            )
            ->where('O.user_id', $user_id)
            ->orderBy('O.created_at', 'desc')
            ->get();

        return $orders;
    }

    // This method will return a certain order from DB with specfic ID
    public static function getOrderById(string $id) {
        $order = Order::find($id);

        if ( $order->order_type != null ) {

            if ( $order->order_type == "purchased_order") {
                $order = PurchasedOrder::select(
                        'U.username',
                        'U.email' ,
                        'U.first_name',
                        'U.last_name' ,
                        'U.phone_number',
                        'O.*',
                        'P.*',
                        'purchased_orders.*',
                    )
                    ->join('orders as O', 'O.order_id', '=', 'purchased_orders.purchased_order_id')
                    ->join('payments as P', 'O.order_id', '=', 'P.order_id')
                    ->join('users as U', 'U.user_id', '=', 'O.user_id')
                    ->join('purchased_orders as PO', 'O.order_id', '=', 'PO.purchased_order_id')
                    ->with(['purchasedOrderItems.purchasedProduct.product.productImages', 'shippingAddress', 'billingAddress'])
                    ->find($id);
            }
            else if ( $order->order_type == "rental_order" ) {
                $order = RentalOrder::select(
                    'U.username',
                    'U.email',
                    'U.first_name',
                    'U.last_name',
                    'U.phone_number',
                    'O.*',
                    'P.*',
                    'rental_orders.*',
                )
                ->join('orders as O', 'rental_orders.rental_order_id', '=', 'O.order_id')
                ->join('payments as P', 'O.order_id', '=', 'P.order_id')
                ->join('users as U', 'O.user_id', '=', 'U.user_id')
                ->with(['rentalProduct.product.productImages', 'pickupAddress', 'dropoffAddress'])
                ->find($id);
            }

            return $order;
        }
    }

    // This method will store a purchased order with its items, address and payment,
    // or nothing at all. Names and prices come from the DB, never from the request.
    public static function storePurchasedOrder(StorePurchasedOrderRequest $request) {
        return DB::transaction(function () use ($request) {
            $items = [];
            $subtotal = 0;

            foreach ( $request->cart as $line ) {
                $quantity = (int) $line['quantity'];
                $product = OrderService::takeFromStock($line['purchased_product_id'], $quantity);
                $unitPrice = $product->purchasedProduct->price;
                $price = round($unitPrice * $quantity, 2);
                $subtotal += $price;

                $items[] = [
                    'purchased_product_id' => $product->product_id,
                    'name' => $product->name,
                    'quantity' => $quantity,
                    'price' => $price,
                    'price_per_unit' => $unitPrice,
                ];
            }

            $order = OrderService::saveOrder($request, 'purchased_order');
            $address = AddressService::storeAddress($request);

            $purchasedOrder = new PurchasedOrder();
            $purchasedOrder->purchased_order_id = $order->order_id;
            $purchasedOrder->order_type = 'purchased_order';
            $purchasedOrder->order_status = 'pending';
            $purchasedOrder->shipping_address_id = $address->address_id;
            $purchasedOrder->subtotal = $subtotal;
            $purchasedOrder->shipping_fee = $request->shipping_fee;
            $purchasedOrder->grand_total = $subtotal + $request->shipping_fee;
            $purchasedOrder->save();

            foreach ( $items as $item ) {
                $orderItem = new PurchasedOrderItem();
                $orderItem->purchased_order_id = $order->order_id;

                foreach ( $item as $field => $value ) $orderItem->$field = $value;

                $orderItem->save();
            }

            PaymentService::storePayment($request, $order, $purchasedOrder->grand_total);

            return $purchasedOrder;
        });
    }

    // This method will store a rental order with its address and payment, or nothing
    // at all. The amount is the product's own daily rate times the number of days.
    public static function storeRentalOrder(StoreRentalOrderRequest $request) {
        return DB::transaction(function () use ($request) {
            $rentalProduct = RentalProduct::find($request->rental_product_id);

            if ( $rentalProduct == null || $rentalProduct->rent_product_status != 'available' ) {
                throw ValidationException::withMessages([
                    'rental_product_id' => 'This equipment is not available for rent right now.',
                ]);
            }

            $days = (int) ($request->days ?? 1);
            $amount = round($rentalProduct->daily_base_rate * $days, 2);

            $order = OrderService::saveOrder($request, 'rental_order');
            $address = AddressService::storeAddress($request);

            $rentalOrder = new RentalOrder();
            $rentalOrder->rental_order_id = $order->order_id;
            $rentalOrder->rental_product_id = $rentalProduct->rental_product_id;
            $rentalOrder->pickup_location_id = $address->address_id;
            $rentalOrder->order_type = 'rental_order';
            $rentalOrder->rental_days = $days;
            $rentalOrder->rental_status = 'quote';
            $rentalOrder->pickup_status = 'pending';
            $rentalOrder->dropoff_status = 'pending';
            $rentalOrder->base_rental_amount = $amount;
            $rentalOrder->tax_amount = 0;
            $rentalOrder->total_amount = $amount;
            $rentalOrder->save();

            PaymentService::storePayment($request, $order, $amount);

            return $rentalOrder;
        });
    }

    // This method will update a single order in DB with specific ID
    public static function updateOrder(Request $request, Order $order) {
        return DB::transaction(fn () => OrderService::applyOrderUpdate($request, $order));
    }

    private static function applyOrderUpdate(Request $request, Order $order) {

        if ( $order->order_type ) {

            $payment = Payment::where('order_id', $order->order_id)->first();
            $payment->payment_method = $request->payment_method;
            $payment->payment_status = $request->payment_status;

            if ($request->payment_status == "completed" ) $payment->paid_at = Carbon::now();

            $payment->save();

            if ( $order->order_type == "purchased_order" ) {
                $purchasedOrder = OrderService::editPurchasedOrder($request, $order);

                return $purchasedOrder;
            }
            else if ( $order->order_type == "rental_order" ) {
                $rentalOrder = OrderService::editRentalOrder($request, $order);

                return $rentalOrder;
            }
        }
    }

    // Moves order items to a status. Cancelling an item returns its quantity to
    // the stock, reopening it takes the quantity again.
    public static function setItemsStatus($items, string $status) {
        foreach ( $items as $item ) {
            if ( $status == 'cancelled' && $item->status != 'cancelled' ) {
                Product::where('product_id', $item->purchased_product_id)
                    ->whereNotNull('stock_quantity')
                    ->increment('stock_quantity', $item->quantity);
            }
            else if ( $status != 'cancelled' && $item->status == 'cancelled' ) {
                OrderService::takeFromStock($item->purchased_product_id, $item->quantity);
            }

            $item->status = $status;
            $item->save();
        }
    }

    // The status of a group of items: the least advanced one that is not cancelled
    public static function statusOfItems($items) {
        foreach ( OrderService::$allowedOrderStatus as $status ) {
            if ( $items->contains('status', $status) ) return $status;
        }

        return null;
    }

    // Brings the status and the totals of an order in line with its items. A fully
    // cancelled order keeps its totals, as a record of what was ordered.
    public static function refreshPurchasedOrder(PurchasedOrder $purchasedOrder) {
        $items = $purchasedOrder->purchasedOrderItems()->get();
        $active = $items->where('status', '!=', 'cancelled');

        $purchasedOrder->order_status = OrderService::statusOfItems($items) ?? $purchasedOrder->order_status;

        if ( $active->isNotEmpty() ) {
            $purchasedOrder->subtotal = $active->sum('price');
            $purchasedOrder->grand_total = $purchasedOrder->subtotal + $purchasedOrder->shipping_fee;

            Payment::where('order_id', $purchasedOrder->purchased_order_id)
                ->update(['amount' => $purchasedOrder->grand_total]);
        }

        $purchasedOrder->save();
    }

    // Confirmed and active rentals hold the equipment, all other statuses free it
    public static function setRentalStatus(RentalOrder $rentalOrder, string $status) {
        $holding = ['confirmed', 'active'];
        $wasHolding = in_array($rentalOrder->rental_status, $holding);
        $isHolding = in_array($status, $holding);

        $rentalProduct = RentalProduct::lockForUpdate()->find($rentalOrder->rental_product_id);

        if ( $isHolding && !$wasHolding ) {
            if ( $rentalProduct->rent_product_status != 'available' ) {
                throw ValidationException::withMessages([
                    'status' => 'This equipment is not available right now, so the rental cannot be confirmed.',
                ]);
            }

            $rentalProduct->rent_product_status = 'rented';
            $rentalProduct->save();
        }
        else if ( $wasHolding && !$isHolding && $rentalProduct->rent_product_status == 'rented' ) {
            $rentalProduct->rent_product_status = 'available';
            $rentalProduct->save();
        }

        $rentalOrder->rental_status = $status;
        $rentalOrder->save();
    }

    // This method will delete a single order in DB
    public static function deleteOrderById(string $id) {
        $order = Order::find($id);

        if ( $order == null ) return null;

        $order->delete();

        return $order;
    }

    // This method will validate the requirment for store purchased order
    public static function validateStoreOrder($request) {
        $purchasedOrderStoreRules = [
            'order_type' => 'required|string|in:'.implode(',', OrderService::$allowedOrderTypes),
            'discount_amount' => 'nullable|numeric',
            'cancelled_at' => 'nullable|string',
            'cancellation_reason' => 'nullable|string',

        ];

        $validator = Validator::make($request->all(), $purchasedOrderStoreRules);

        return $validator;
    }

    // This method will validate the requirment for update purchased order
    public static function validateUpdatePurchasedOrder($request) {

        $purchasedOrderUpdateRules = [
            'order_type' => 'required|string|in:purchased_order',
            'payment_method' => 'required|string',
            'payment_status' => 'required|string|in:'.implode(',', OrderService::$allowedPaymentStatus),
            'order_status' => 'required|string|in:'.implode(',', OrderService::$allowedOrderStatus),
        ];

        $validator = Validator::make($request->all(), $purchasedOrderUpdateRules);

        return $validator;
    }

    // This method will validate the requirment for update rental order
    public static function validateUpdateRentalOrder($request) {

        $rentalOrderUpdateRules = [
            'order_type' => 'required|string|in:rental_order',
            'payment_method' => 'required|string',
            'payment_status' => 'required|string|in:'.implode(',', OrderService::$allowedPaymentStatus),
            'rental_status' => 'required|string|in:'.implode(',', OrderService::$allowedRentStatus),
            'pickup_status' => 'required|string|in:'.implode(',', OrderService::$allowedPickupStatus),
            'dropoff_status' => 'required|string|in:'.implode(',', OrderService::$allowedDropoffStatus),
        ];

        $validator = Validator::make($request->all(), $rentalOrderUpdateRules);

        return $validator;
    }


    // ========================= Private Static Methods =========================

    private static function saveOrder($request, $orderType) {
        $order = new Order();

        $order->user_id = $request->user()->user_id;
        $order->order_type = $orderType;
        $order->order_date = Carbon::now();

        $order->save();

        return $order;
    }

    // Reserves the quantity of a product that is on sale. A null stock means that
    // the seller does not track it, so it has no limit.
    private static function takeFromStock($productId, int $quantity) {
        $product = Product::with('purchasedProduct')->lockForUpdate()->find($productId);

        if ( $product == null || $product->purchasedProduct == null || !$product->purchasedProduct->is_active ) {
            throw ValidationException::withMessages([
                'cart' => 'A product in your cart is no longer available. Remove it and try again.',
            ]);
        }

        if ( $product->stock_quantity !== null ) {
            if ( $product->stock_quantity < $quantity ) {
                throw ValidationException::withMessages([
                    'cart' => "Only {$product->stock_quantity} of {$product->name} left in stock.",
                ]);
            }

            $product->decrement('stock_quantity', $quantity);
        }

        return $product;
    }

    private static function editPurchasedOrder($request, $order) {
        $purchasedOrder = PurchasedOrder::with('purchasedOrderItems')->find($order->order_id);
        $items = $purchasedOrder->purchasedOrderItems;

        // Items that a seller cancelled stay cancelled, unless the whole order is reopened
        if ( $purchasedOrder->order_status != 'cancelled' ) $items = $items->where('status', '!=', 'cancelled');

        OrderService::setItemsStatus($items, $request->order_status);

        $purchasedOrder->order_status = $request->order_status;
        OrderService::refreshPurchasedOrder($purchasedOrder);

        $purchasedOrder = PurchasedOrder::select(
                'U.username',
                'U.email',
                'U.first_name',
                'U.last_name',
                'U.phone_number',
                'O.*',
                'P.*',
                'purchased_orders.*',
            )
            ->join('orders as O', 'purchased_orders.purchased_order_id', '=', 'O.order_id')
            ->join('payments as P', 'O.order_id', '=', 'P.order_id')
            ->join('users as U', 'O.user_id', '=', 'U.user_id')
            ->find($order->order_id);

        return $purchasedOrder;
    }

    private static function editRentalOrder($request, $order) {
        $rentalOrder = RentalOrder::find($order->order_id);

        $rentalOrder->pickup_status = $request->pickup_status;
        $rentalOrder->dropoff_status = $request->dropoff_status;

        OrderService::setRentalStatus($rentalOrder, $request->rental_status);

        $rentalOrder = RentalOrder::select(
                'U.username',
                'U.email',
                'U.first_name',
                'U.last_name',
                'U.phone_number',
                'O.*',
                'P.*',
                'rental_orders.*',
            )
            ->join('orders as O', 'rental_orders.rental_order_id', '=', 'O.order_id')
            ->join('payments as P', 'O.order_id', '=', 'P.order_id')
            ->join('users as U', 'O.user_id', '=', 'U.user_id')
            ->find($order->order_id);

        return $rentalOrder;
    }
}
