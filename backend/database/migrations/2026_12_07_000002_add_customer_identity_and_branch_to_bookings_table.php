<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->foreignId('user_id')->nullable()->after('vehicle_id')->constrained('users')->nullOnDelete();
            $table->string('id_type', 20)->nullable()->after('customer_email');
            $table->string('id_number', 40)->nullable()->after('id_type');
            $table->string('date_of_birth', 40)->nullable()->after('id_number');
            $table->string('license_number', 60)->nullable()->after('date_of_birth');
            $table->string('assigned_branch', 255)->nullable()->after('pickup_location');
            $table->string('handover_status', 30)->default('pending')->after('status');
            $table->timestamp('abandoned_at')->nullable()->after('admin_notes');
            $table->timestamp('confirmed_at')->nullable()->after('abandoned_at');
            $table->json('notification_log')->nullable()->after('confirmed_at');
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropConstrainedForeignId('user_id');
            $table->dropColumn([
                'id_type',
                'id_number',
                'date_of_birth',
                'license_number',
                'assigned_branch',
                'handover_status',
                'abandoned_at',
                'confirmed_at',
                'notification_log',
            ]);
        });
    }
};
