<?php

namespace Database\Factories;

use App\Models\Parking;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Parking>
 */
class ParkingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array {
    return [
        'nom' => fake()->company() . ' Parking',
        'pays' => 'Sénégal',
        'departement' => fake()->city(),
        'quartier' => fake()->streetName(),
        'capacite' => fake()->numberBetween(10, 100),
        'latitude' => fake()->latitude(),
        'longitude' => fake()->longitude(),
        'statut' => 'valide',
        'proprietaire_id' => \App\Models\User::where('role', 'proprietaire')->inRandomOrder()->first()->id ?? 1,
    ];
}
}
