<?php

namespace App\Http\Controllers\farmer;

use App\Http\Controllers\Controller;
use App\Http\Requests\order\purchasedOrder\StorePurchasedOrderRequest;
use App\Http\Requests\order\rentalOrder\StoreRentalOrderRequest;
use App\Services\AddressService;
use App\Services\OrderService;
use App\Services\PaymentService;
use App\Services\ResponseService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // Define address types for purchased order
    private $allowedPurchasedAddressTypes = [
        'shipping',
        'billing',
    ];

    // Define address types for rental order
    private $allowedRentalAddressTypes = [
        'pickup',
        'dropoff',
    ];

    public function savePurchasedOrder(StorePurchasedOrderRequest $request) {

        if ( empty( $request->cart ) ) {
            return response()->json([
                'status' => 400,
                'message' => 'Your cart is empty',
            ], 400);
        }

        // Validate everything first, so that a rejected request leaves nothing behind
        $validator = AddressService::validateStoreAddress($request, $this->allowedPurchasedAddressTypes);

        if ( $validator->fails() ) return ResponseService::faliedValidationResponse($validator);

        $validator = PaymentService::validateStorePayment($request);

        if ( $validator->fails() ) return ResponseService::faliedValidationResponse($validator);

        $purchasedOrder = OrderService::storePurchasedOrder($request);

        return response()->json([
            'status' => 200,
            'id' => $purchasedOrder->purchased_order_id,
            'message' => 'You have successfully placed your order',
        ], 200);
    }

    public function saveRentalOrder(StoreRentalOrderRequest $request) {

        $validator = AddressService::validateStoreAddress($request, $this->allowedRentalAddressTypes);

        if ( $validator->fails() ) return ResponseService::faliedValidationResponse($validator);

        $validator = PaymentService::validateStorePayment($request);

        if ( $validator->fails() ) return ResponseService::faliedValidationResponse($validator);

        $rentalOrder = OrderService::storeRentalOrder($request);

        return response()->json([
            'status' => 200,
            'id' => $rentalOrder->rental_order_id,
            'message' => 'You have successfully placed your order',
        ], 200);
    }

    public function createPaymentIntent(Request $request) {

    }

    // This
}
