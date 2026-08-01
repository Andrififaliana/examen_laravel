<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Exchange;
use App\Models\Review;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    /** Statistiques du tableau de bord admin (GET /admin/stats). */
    public function index(Request $request)
    {
        $echanges = Exchange::all();
        $termines = $echanges->where('statut', 'TERMINE')->count();

        $categories = Category::all();
        $categoriesPopulaires = $categories
            ->map(function ($c) {
                return [
                    'nom' => $c->nom,
                    'count' => Skill::where('category_id', $c->id)->count(),
                ];
            })
            ->sortByDesc('count')
            ->take(5)
            ->values();

        $statuts = ['en_attente', 'accepte', 'planifie', 'en_cours', 'termine', 'annule'];
        $echangesParStatut = collect($statuts)->map(function ($statut) use ($echanges) {
            $bd = match ($statut) {
                'en_attente' => 'EN_ATTENTE',
                'accepte' => 'ACCEPTE',
                'planifie' => 'PLANIFIE',
                'en_cours' => 'EN_COURS',
                'termine' => 'TERMINE',
                'annule' => 'ANNULE',
                default => $statut,
            };
            return [
                'statut' => $statut,
                'count' => $echanges->where('statut', $bd)->count(),
            ];
        });

        return response()->json([
            'nbUtilisateurs' => User::count(),
            'nbCompetences' => Skill::count(),
            'nbCategories' => $categories->count(),
            'nbEchanges' => $echanges->count(),
            'nbEchangesTermines' => $termines,
            'noteMoyenne' => round((float) Review::avg('note') ?? 0, 1),
            'categoriesPopulaires' => $categoriesPopulaires,
            'echangesParStatut' => $echangesParStatut,
        ]);
    }
}
