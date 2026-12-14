<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('payment_status', 24)->default('unpaid')->after('payment_method');
            $table->string('payment_gateway', 40)->nullable()->after('payment_status');
            $table->string('payment_transaction_id', 120)->nullable()->index()->after('payment_gateway');
            $table->timestamp('paid_at')->nullable()->after('confirmed_at');
            $table->timestamp('returned_at')->nullable()->after('paid_at');
            $table->json('payment_meta')->nullable()->after('notification_log');
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropIndex(['payment_transaction_id']);
            $table->dropColumn([
                'payment_status',
                'payment_gateway',
                'payment_transaction_id',
                'paid_at',
                'returned_at',
                'payment_meta',
            ]);
        });
    }
};
