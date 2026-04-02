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
    Schema::create('parkings', function (Blueprint $table) {
        $table->id();
        $table->string('nom');
        $table->string('pays')->default('Sénégal'); // Valeur par défaut pour ton marché cible [cite: 1]
        $table->string('departement')->index(); // Indexé pour la recherche rapide [cite: 5]
        $table->string('quartier')->index();
        $table->text('description')->nullable(); // 'text' permet des descriptions plus longues que 'string'
        $table->decimal('latitude', 10, 7);
        $table->decimal('longitude', 10, 7);
        $table->unsignedInteger('capacite'); // Ne peut pas être négatif
        $table->string('image')->nullable(); // Pour stocker le chemin de la photo du parking
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('parkings');
    }
};
