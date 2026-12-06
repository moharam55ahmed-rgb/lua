<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('make');
            $table->string('model');
            $table->string('category')->index();
            $table->string('body');
            $table->string('body_en');
            $table->string('image');
            $table->string('alt')->nullable();
            $table->string('tagline');
            $table->string('tagline_en');
            $table->json('description');
            $table->json('description_en');
            $table->unsignedInteger('price_per_day');
            $table->unsignedInteger('price_per_week');
            $table->unsignedInteger('price_per_month');
            $table->unsignedInteger('deposit')->default(2000);
            $table->unsignedInteger('daily_km')->default(250);
            $table->unsignedInteger('min_age')->default(21);
            $table->string('availability')->default('available')->index();
            $table->boolean('chauffeur_available')->default(true);
            $table->json('specs');
            $table->json('features');
            $table->json('features_en');
            $table->json('gallery');
            $table->json('showcase360')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
