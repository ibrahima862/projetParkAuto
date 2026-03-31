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
        Schema::create('plan_abonnements', function (Blueprint $table) {
            $table->id();
            $table->string('duree');
            $table->integer('prix');
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('parking_id')->constrained('parkings')->onDelete('cascade');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plan_abonnements');
    }
};
