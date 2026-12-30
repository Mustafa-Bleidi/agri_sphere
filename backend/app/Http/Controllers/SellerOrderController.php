<?php

namespace App\Http\Controllers;

use App\Services\ResponseService;
use App\Services\SellerOrderService;
use Illuminate\Http\Request;

class SellerOrderController extends Controller
{
    // This method will return the orders that contain the seller's products
    public function index(Request $request)
    {
        return ResponseService::allItemsResponse(SellerOrderService::listFor($request->user()));
    }

    // This method will move the seller's part of an order to its next status
    public function update(Request $request, string $id)
    {
        $request->validate(['status' => 'required|string']);

        $order = SellerOrderService::updateStatus($request->user(), $id, $request->status);

        if ( $order == null ) return ResponseService::itemNotFoundResponse('Order', $id);

        return ResponseService::successUpdateItemResponse('Order', $id, $order);
    }
}
