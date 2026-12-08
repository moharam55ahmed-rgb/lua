<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 60)->nullable()->index()->after('email');
            $table->string('id_type', 20)->nullable()->after('phone');
            $table->string('id_number', 40)->nullable()->after('id_type');
            $table->string('date_of_birth', 40)->nullable()->after('id_number');
            $table->string('license_number', 60)->nullable()->after('date_of_birth');
            $table->string('branch_city', 120)->nullable()->index()->after('is_active');
            $table->string('branch_location', 255)->nullable()->after('branch_city');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'phone',
                'id_type',
                'id_number',
                'date_of_birth',
                'license_number',
                'branch_city',
                'branch_location',
            ]);
        });
    }
};
