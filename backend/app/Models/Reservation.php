<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $fillable = ['date_debut', 'date_fin', 'statut', 'client_id', 'parking_id'];   

    public function client()
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function parking()
    {
        return $this->belongsTo(Parking::class, 'parking_id');
    }
}
