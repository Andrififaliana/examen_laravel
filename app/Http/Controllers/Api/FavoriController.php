<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\FavoriResource;
use App\Models\Favori;
use App\Models\User;
use Illuminate\Http\Request;

class FavoriController extends Controller
{
    /** Favoris de l'utilisateur connecté. */
    public function index(Request $request)
    {
        $favoris = Favori::with(['expert'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        // Pré-charge en masse les agrégats des experts (note moyenne, nb d'avis,
        // nb d'échanges) : évite le N+1 dans l'UserResource embarqué.
        $experts = $favoris->map(fn ($f) => $f->expert)->filter()->values();
        User::prechargeAgregats($experts);

        return FavoriResource::collection($favoris);
    }

    /** Ajout d'un expert aux favoris. */
    public function store(Request $request)
    {
        $request->validate([
            'expertId' => 'required|exists:users,id',
        ]);

        $favori = Favori::firstOrCreate([
            'user_id' => $request->user()->id,
            'expert_id' => $request->expertId,
        ]);

        return response()->json([
            'message' => 'Favori ajouté',
            'favori' => new FavoriResource($favori->load('expert')),
        ], 201);
    }

    /** Retrait d'un favori. */
    public function destroy(Request $request, $id)
    {
        $favori = Favori::findOrFail($id);

        if ($favori->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $favori->delete();

        return response()->json([
            'message' => 'Favori supprimé',
        ]);
    }
}
