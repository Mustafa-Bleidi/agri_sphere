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
        Schema::create('consultations', function (Blueprint $table) {
            $table->id('consultation_id');

            $table->unsignedBigInteger('farmer_id');
            $table->foreign('farmer_id')->references('user_id')->on('users')->onDelete('cascade');

            // Null until an engineer accepts the request
            $table->unsignedBigInteger('engineer_id')->nullable();
            $table->foreign('engineer_id')->references('user_id')->on('users')->onDelete('set null');

            $table->unsignedBigInteger('conversation_id')->nullable();
            $table->foreign('conversation_id')->references('conversation_id')->on('conversations')->onDelete('set null');

            $table->string('type', 20)->default('question'); // question, pest
            $table->string('topic');
            $table->text('content');
            $table->string('image')->nullable();
            $table->string('status', 20)->default('pending'); // pending, active, closed

            // The farmer's review, once the consultation is closed
            $table->tinyInteger('rating')->nullable();
            $table->text('review_comment')->nullable();
            $table->timestamp('reviewed_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consultations');
    }
};
