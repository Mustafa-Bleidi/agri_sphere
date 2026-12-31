<?php

namespace App\Services;

use App\Models\Consultation;
use App\Models\ManagementUserProduct;
use App\Models\Product;
use App\Models\PurchasedOrderItem;
use App\Models\RentalOrder;
use App\Models\Review;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** Farmers' reviews of products they received, and what sellers see of them. */
class SellerReviewService
{
    // One review per farmer and product: a second one replaces the first
    public static function store(User $farmer, string $productId, int $rating, ?string $comment): ?Review
    {
        $product = Product::find($productId);

        if ( $product == null ) return null;

        if ( !self::hasReceived($farmer, $product) ) {
            throw ValidationException::withMessages([
                'rating' => 'You can rate a product once you have received it.',
            ]);
        }

        return DB::transaction(function () use ($farmer, $product, $rating, $comment) {
            $review = Review::updateOrCreate(
                ['user_id' => $farmer->user_id, 'product_id' => $product->product_id],
                ['rating' => $rating, 'comment' => $comment, 'is_verified_purchase' => true],
            );

            $reviews = $product->productReviews();
            $product->update([
                'average_rating' => round((float) $reviews->avg('rating'), 2),
                'total_reviews' => $reviews->count(),
            ]);

            return $review;
        });
    }

    // Reviews of the seller's products and, for engineers, of their consultations
    public static function listFor(User $seller)
    {
        $products = Review::with(['user', 'product'])
            ->whereIn('product_id', ManagementUserProduct::where('user_id', $seller->user_id)->select('product_id'))
            ->get()
            ->map(fn ($review) => [
                'id' => 'product-'.$review->review_id,
                'type' => 'product',
                'farmer' => $review->user->display_name,
                'subject' => $review->product->name,
                'rating' => $review->rating,
                'comment' => $review->comment,
                'date' => $review->updated_at,
            ]);

        $consultations = Consultation::with('farmer')
            ->where('engineer_id', $seller->user_id)
            ->whereNotNull('rating')
            ->get()
            ->map(fn ($consultation) => [
                'id' => 'consultation-'.$consultation->consultation_id,
                'type' => 'consultation',
                'farmer' => $consultation->farmer->display_name,
                'subject' => $consultation->topic,
                'rating' => $consultation->rating,
                'comment' => $consultation->review_comment,
                'date' => $consultation->reviewed_at,
            ]);

        return $products->concat($consultations)->sortByDesc('date')->values();
    }

    private static function hasReceived(User $farmer, Product $product): bool
    {
        return PurchasedOrderItem::where(['purchased_product_id' => $product->product_id, 'status' => 'delivered'])
                ->whereHas('purchasedOrder.order', fn ($query) => $query->where('user_id', $farmer->user_id))
                ->exists()
            || RentalOrder::where(['rental_product_id' => $product->product_id, 'rental_status' => 'completed'])
                ->whereHas('order', fn ($query) => $query->where('user_id', $farmer->user_id))
                ->exists();
    }
}
