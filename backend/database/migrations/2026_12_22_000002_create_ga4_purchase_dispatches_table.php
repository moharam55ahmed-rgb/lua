<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ga4_purchase_dispatches', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_id', 80)->unique();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('measurement_id', 40)->default('');
            $table->string('client_id', 120)->default('');
            $table->string('status', 32)->default('pending')->index();
            $table->unsignedSmallInteger('http_status')->nullable();
            $table->json('payload_summary')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ga4_purchase_dispatches');
    }
};
