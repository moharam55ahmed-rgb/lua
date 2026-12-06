<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained('vehicles')->cascadeOnDelete();
            $table->string('author');
            $table->string('author_en');
            $table->string('city');
            $table->string('city_en');
            $table->unsignedTinyInteger('rating')->default(5);
            $table->text('comment');
            $table->text('comment_en');
            $table->string('date_label')->nullable();
            $table->string('date_label_en')->nullable();
            $table->boolean('verified')->default(true);
            $table->boolean('is_approved')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
