<?php

namespace Tests\Feature;

use Tests\TestCase;

class ParkingTest extends TestCase
{
    /**
     * A basic feature test example.
     */
    public function test_example(): void
    {
        \App\Models\Parking::factory()->create([
        'statut' => 'valide'
    ]);

    \App\Models\Parking::factory()->create([
        'statut' => 'en_attente'
    ]);

    $response = $this->getJson('/api/parkings');

    $response->assertStatus(200);

    // Vérifie qu'on a seulement les parkings valides
    $response->assertJsonCount(1);
    }


    public function test_create_parking()
{
    $user = \App\Models\User::factory()->create();

    $this->actingAs($user);

    $response = $this->postJson('/api/parkings', [
        'proprietaire_id'=>2,
        'nom' => 'Parking Test',
        'departement' => 'Dakar',
        'pays'=>'senegal',
        'quartier' => 'Medina',
        'description' => 'Test parking',
        'capacite' => 50,
        'prix_base' => 1000,
        'duree_base' => 1,
        'statut'=>'en_attente'
    ]);

    $response->assertStatus(201);

    $this->assertDatabaseHas('parkings', [
        'nom' => 'Parking Test'
    ]);
}

public function test_show_parking()
{
    $parking = \App\Models\Parking::factory()->create();

    $response = $this->getJson("/api/parkings/{$parking->id}");

    $response->assertStatus(200);
    $response->assertJsonFragment([
        'id' => $parking->id
    ]);
}

public function test_update_parking()
{
    $user = \App\Models\User::factory()->create();

    $parking = \App\Models\Parking::factory()->create([
        'proprietaire_id' => $user->id
    ]);

    $this->actingAs($user);

    $response = $this->putJson("/api/parkings/{$parking->id}", [
        'nom' => 'Parking Updated',
        'prix_base' => 2000,
        'capacite' => 100,
    ]);

    $response->assertStatus(200);

    $this->assertDatabaseHas('parkings', [
        'nom' => 'Parking Updated'
    ]);
}
}
