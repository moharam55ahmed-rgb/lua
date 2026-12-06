<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('title', 160)->nullable();
            $table->string('discount_type', 20)->default('percentage');
            $table->unsignedInteger('discount_value')->default(10);
            $table->unsignedInteger('max_discount_amount')->nullable();
            $table->unsignedInteger('min_order_amount')->default(0);
            $table->unsignedInteger('max_uses')->nullable();
            $table->unsignedInteger('used_count')->default(0);
            $table->string('customer_name', 160)->nullable();
            $table->string('customer_phone', 60)->nullable()->index();
            $table->string('customer_email', 180)->nullable();
            $table->string('starts_at', 40)->nullable();
            $table->string('expires_at', 40)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupons');
    }
};
