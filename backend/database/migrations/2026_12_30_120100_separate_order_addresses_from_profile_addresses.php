<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Order addresses used to be saved as 'user_address', so the profile page showed
 * and edited the address of an order. Give them their own type.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $orderAddresses = [
            'shipping' => DB::table('purchased_orders')->whereNotNull('shipping_address_id')->pluck('shipping_address_id'),
            'pickup' => DB::table('rental_orders')->whereNotNull('pickup_location_id')->pluck('pickup_location_id'),
        ];
        $usedByOrders = $orderAddresses['shipping']->merge($orderAddresses['pickup'])->flip();

        DB::transaction(function () use ($orderAddresses, $usedByOrders) {
            // The first 'user_address' of a user is the one their profile shows. When
            // it belongs to an order, copy it so that the profile keeps its address.
            DB::table('addresses')
                ->where('address_type', 'user_address')
                ->orderBy('address_id')
                ->get()
                ->groupBy('user_id')
                ->each(function ($addresses) use ($usedByOrders) {
                    $isFree = fn ($address) => !$usedByOrders->has($address->address_id);

                    if ( $addresses->contains($isFree) ) return;

                    $copy = (array) $addresses->first();
                    unset($copy['address_id']);
                    DB::table('addresses')->insert($copy);
                });

            foreach ( $orderAddresses as $type => $ids ) {
                foreach ( $ids->chunk(500) as $chunk ) {
                    DB::table('addresses')
                        ->whereIn('address_id', $chunk)
                        ->where('address_type', 'user_address')
                        ->update(['address_type' => $type]);
                }
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // The old data was wrong, there is nothing to restore.
    }
};
