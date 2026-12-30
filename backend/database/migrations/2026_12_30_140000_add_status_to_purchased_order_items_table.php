<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('purchased_order_items', function (Blueprint $table) {
            // One order can hold products of several sellers, and each of them
            // handles their own part. Same values as purchased_orders.order_status.
            $table->string('status', 20)->default('pending');
        });

        DB::statement(
            'UPDATE purchased_order_items SET status = (SELECT order_status FROM purchased_orders'
            .' WHERE purchased_orders.purchased_order_id = purchased_order_items.purchased_order_id)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('purchased_order_items', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
