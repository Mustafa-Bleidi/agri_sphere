<?php

namespace App\Http\Controllers;

use App\Services\ResponseService;
use App\Services\SellerReviewService;
use Illuminate\Http\Request;

class SellerReviewController extends Controller
{
    // This method will return the reviews that farmers left for the seller
    public function index(Request $request)
    {
        return ResponseService::allItemsResponse(SellerReviewService::listFor($request->user()));
    }

    // This method will store a farmer's review of a product they received
    public function store(Request $request, string $productId)
    {
        $data = $request->validate([
            'rating' => 'required|integer|between:1,5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $review = SellerReviewService::store($request->user(), $productId, $data['rating'], $data['comment'] ?? null);

        if ( $review == null ) return ResponseService::itemNotFoundResponse('Product', $productId);

        return ResponseService::singleItemsResponse($review);
    }
}
