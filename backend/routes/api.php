<?php

use App\Http\Controllers\TestController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - LogiTrack Pro v3.0
|--------------------------------------------------------------------------
*/

// --- 1. ROUTES PUBLIQUES (Ouvertes à tous) ---
Route::get('/test', [TestController::class, 'index']);
