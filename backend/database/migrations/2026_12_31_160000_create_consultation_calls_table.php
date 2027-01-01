<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('consultation_calls', function (Blueprint $table) {
            $table->id('call_id');

            $table->unsignedBigInteger('consultation_id');
            $table->foreign('consultation_id')->references('consultation_id')->on('consultations')->onDelete('cascade');

            $table->string('room')->unique();
            $table->dateTime('scheduled_at');
            $table->string('status', 20)->default('scheduled'); // scheduled, completed, cancelled

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consultation_calls');
    }
};
