<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class ProductImageService
{
    // Folders under public/uploads/products, with a resized copy of every image in each
    private const SIZES = ['large', 'small'];

    // This method will store an image of a product. The first image of a product
    // becomes its main one. With $replace, the new image takes the place of all others.
    public static function store(Product $product, UploadedFile $file, bool $replace = false): ProductImage
    {
        $name = $product->product_id.'-'.Str::random(16).'.'.$file->extension();
        $manager = new ImageManager(Driver::class);

        foreach ( self::SIZES as $size ) {
            File::ensureDirectoryExists(self::path($size));

            $image = $manager->read($file->getPathName());
            $size == 'large' ? $image->scaleDown(1200) : $image->coverDown(400, 460);
            $image->save(self::path($size, $name));
        }

        $previous = $replace ? $product->productImages()->get() : collect();

        $productImage = DB::transaction(function () use ($product, $name, $replace, $previous) {
            $productImage = ProductImage::create(['product_id' => $product->product_id, 'image' => $name]);

            if ( $replace || !$product->image ) $product->update(['image' => $name]);

            ProductImage::whereKey($previous->pluck('product_image_id'))->delete();

            return $productImage;
        });

        // Only once the new image is safely saved
        $previous->each(fn ($old) => self::deleteFiles($old->image));

        return $productImage;
    }

    // This method will delete an image. The next image, if any, becomes the main one.
    public static function delete(ProductImage $productImage): void
    {
        $productImage->delete();

        $product = $productImage->product;

        if ( $product->image == $productImage->image ) {
            $product->update(['image' => $product->productImages()->value('image')]);
        }

        self::deleteFiles($productImage->image);
    }

    public static function deleteFiles(string $name): void
    {
        foreach ( self::SIZES as $size ) File::delete(self::path($size, $name));
    }

    private static function path(string $size, string $name = ''): string
    {
        return public_path("uploads/products/{$size}/{$name}");
    }
}
