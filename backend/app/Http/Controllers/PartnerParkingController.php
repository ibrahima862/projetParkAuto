<?php

namespace App\Http\Controllers;

use App\Models\Abonnement;
use App\Models\Commission;
use App\Models\Parking;
use App\Models\Reservation;
use Illuminate\Http\Request;

class PartnerParkingController extends Controller
{
    public function index(Request $request)
    {
        
        $search = $request->query('search');
        $parkings = Parking::query()
            ->with(['plans', 'services'])
            ->where('proprietaire_id', auth()->id())
            ->when($search, function ($query, $search) {
                return $query->where(function ($q) use ($search) {
                    $q->where('nom', 'like', "%$search%")
                        ->orWhere('quartier', 'like', "%$search%")
                        ->orWhere('departement', 'like', "%$search%");
                });
            })
            ->get()
            ->map(function ($parking) {
                // 1. On récupère le prix le plus bas de la relation 'plans'
                $prixHeure = $parking->plans->min('prix') ?? 0;
                // 2. On transforme les noms des services en 'tags' pour le design React
                $tags = $parking->services->pluck('nom')->toArray();
                
                $disponible = $parking->capacite - $parking->reservations()
                    ->where('parking_status', 'garé')
                    ->count();
                 $annulations = Reservation::where('statut', 'annule')
                    ->latest()
                    ->take(5)
                    ->get();
                return [
                    'id' => $parking->id,
                    'nom' => $parking->nom,
                    'quartier' => $parking->quartier,
                    'prix_base' => (int) $prixHeure,
                    'capacite' => (int) $parking->capacite,
                    'disponible' => (int) $disponible,
                    'statut' => $parking->statut,
                    'image' => $parking->image,
                    'tags' => $tags,
                    'isVerifie' => $parking->statut === 'valide',
                    'note' => 4.5,
                    'nbAvis' => 12,
                    'distance' => '0.8 km',
                    'annulations'=>$annulations

                ];
            });

        return response()->json($parkings);
    }

  public function show(Request $request, $id)
{
    $parking = Parking::with(['plans', 'services', 'vehiculeTypes']) // Ajoute les relations ici
        ->where('proprietaire_id', $request->user()->id)
        ->where('id', $id)
        ->first();

    if (!$parking) {
        return response()->json(['message' => 'Accès refusé.'], 403); 
    }

    $parking->ca_mensuel = $parking->reservations()
        ->where('statut', 'confirme')
        ->whereMonth('created_at', now()->month)
        ->sum('montant_total');

    return response()->json($parking);
}
    public function getDashboardStats(Request $request)
{
    $user = $request->user();
    $days = $request->query('days', 30);
    $startDate = now()->subDays((int)$days);
    $parkingIds = $user->parkings()->pluck('id');

    // 1. CHIFFRE D'AFFAIRES BRUT (CA)
    $totalMontantReservation = Reservation::whereIn('parking_id', $parkingIds)
        ->whereIn('statut', ['payé', 'terminé', 'confirme'])
        ->where('date_debut', '>=', $startDate)
        ->sum('montant_total');

    $totalMontantAbonnement = Abonnement::whereIn('parking_id', $parkingIds)
        ->where('statut', 'actif')
        ->sum('prix');

    $ca_brut = $totalMontantAbonnement + $totalMontantReservation;

    // 2. CALCUL DES COMMISSIONS (Le montant que la plateforme prélève)
    $totalCommissions = Commission::where(function ($query) use ($parkingIds) {
            $query->whereHas('reservation', function ($q) use ($parkingIds) {
                $q->whereIn('parking_id', $parkingIds);
            })->orWhereHas('abonnement', function ($q) use ($parkingIds) {
                $q->whereIn('parking_id', $parkingIds);
            });
        })
        ->where('statut', 'valide')
        ->where('created_at', '>=', $startDate)
        ->sum('montant');

    // Revenu Net pour le partenaire
    $revenu_net = $ca_brut - $totalCommissions;

    // 3. STATISTIQUES DE VOLUME
    $reservations_count = Reservation::whereIn('parking_id', $parkingIds)
        ->where('date_debut', '>=', $startDate)
        ->count();

    $nouveaux_clients = Reservation::whereIn('parking_id', $parkingIds)
        ->where('date_debut', '>=', $startDate)
        ->distinct('user_id')
        ->count();

    // 4. HEURES DE POINTE (Optimisé pour éviter 8 requêtes)
    $heures_pointe = [];
    $tranches = [8, 10, 12, 14, 16, 18, 20, 22];
    foreach ($tranches as $heure) {
        $heures_pointe[] = Reservation::whereIn('parking_id', $parkingIds)
            ->whereRaw("HOUR(date_debut) BETWEEN ? AND ?", [$heure, $heure + 1])
            ->where('date_debut', '>=', $startDate)
            ->count();
    }

    // 5. REVENUS NETS DES 6 DERNIERS MOIS (Graphique)
    $revenus_mois = [];
    for ($i = 5; $i >= 0; $i--) {
        $month = now()->subMonths($i);
        
        // CA Brut du mois
        $sumBrut = Reservation::whereIn('parking_id', $parkingIds)
            ->whereIn('statut', ['confirme', 'termine'])
            ->whereMonth('date_debut', $month->month)
            ->whereYear('date_debut', $month->year)
            ->sum('montant_total');
        
        // Commissions du mois
        $sumCom = Commission::whereHas('reservation', function($q) use ($parkingIds) {
                $q->whereIn('parking_id', $parkingIds);
            })
            ->whereMonth('created_at', $month->month)
            ->whereYear('created_at', $month->year)
            ->sum('montant');

        $revenus_mois[] = (int) ($sumBrut - $sumCom);
    }

    // 6. DÉTAIL PAR PARKING (Net de commission)
    $revenus_detail = $user->parkings()->get()->map(function ($p) use ($startDate, $revenu_net) {
        $brut = $p->reservations()
            ->whereIn('statut', ['confirme', 'termine'])
            ->where('date_debut', '>=', $startDate)
            ->sum('montant_total');
        
        $com = Commission::whereHas('reservation', function($q) use ($p) {
                $q->where('parking_id', $p->id);
            })
            ->where('created_at', '>=', $startDate)
            ->sum('montant');

        $net = $brut - $com;

        return [
            'label' => $p->nom,
            'value' => (int) $net,
            'pct' => $revenu_net > 0 ? round(($net / $revenu_net) * 100) : 0
        ];
    });

    // 7. TAUX D'OCCUPATION (Logique inchangée)
    $taux_semaine = [];
    for ($i = 0; $i < 7; $i++) {
        $dayCount = Reservation::whereIn('parking_id', $parkingIds)
            ->whereRaw("WEEKDAY(date_debut) = ?", [$i])
            ->where('date_debut', '>=', $startDate)
            ->count();
        $taux_semaine[] = min(100, $dayCount * 10);
    }
    $occupation_moyenne = count($taux_semaine) > 0 ? array_sum($taux_semaine) / count($taux_semaine) : 0;

    return response()->json([
        'ca_total' => (int) $revenu_net,
        'ca_brut' => (int) $ca_brut,     
        'reservations' => $reservations_count,
        'occupation' => round($occupation_moyenne),
        'nouveaux_clients' => $nouveaux_clients,
        'heures_pointe' => $heures_pointe,
        'revenus_mois' => $revenus_mois,
        'revenus_detail' => $revenus_detail,
        'taux_semaine' => $taux_semaine,
    ]);
}

}
