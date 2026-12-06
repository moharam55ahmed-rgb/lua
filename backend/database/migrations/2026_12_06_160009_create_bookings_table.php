<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();
            $table->foreignId('vehicle_id')->nullable()->constrained('vehicles')->nullOnDelete();
            $table->string('vehicle_slug');
            $table->string('vehicle_name');
            $table->string('city');
            $table->string('pickup_location')->nullable();
            $table->string('pickup_date');
            $table->string('dropoff_date');
            $table->unsignedInteger('days')->default(1);
            $table->boolean('with_chauffeur')->default(false);
            $table->json('addons')->nullable();
            $table->string('payment_method')->default('tabby');
            $table->unsignedInteger('subtotal')->default(0);
            $table->unsignedInteger('vat')->default(0);
            $table->unsignedInteger('total')->default(0);
            $table->unsignedInteger('deposit')->default(0);
            $table->string('customer_name');
            $table->string('customer_phone');
            $table->string('customer_email')->nullable();
            $table->string('flight_number')->nullable();
            $table->text('notes')->nullable();
            $table->string('status')->default('pending')->index();
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
