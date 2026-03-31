<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Parking extends Model
{
    protected $fillable = ['nom', 'adresse', 'capacite', 'proprietaire_id'];
    public function proprietaire()
    {
        return $this->belongsTo(User::class, 'proprietaire_id');
    }
    public function services()
    {
        return $this->hasMany(Service::class);
    }
}
