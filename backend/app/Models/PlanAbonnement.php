<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlanAbonnement extends Model
{
    protected $fillable = ['duree', 'prix', 'client_id', 'parking_id'];

    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function parking()
    {
        return $this->belongsTo(Parking::class, 'parking_id');
    }
}
