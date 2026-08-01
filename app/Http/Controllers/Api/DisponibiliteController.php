<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DisponibiliteResource;
use App\Models\Disponibilite;
use Illuminate\Http\Request;

class DisponibiliteController extends Controller
{
    /** Disponibilités d'un utilisateur donné (GET /users/{id}/disponibilites). */
    public function byUser($userId)
    {
        $disponibilites = Disponibilite::where('user_id', $userId)->get();

        return DisponibiliteResource::collection($disponibilites);
    }

    /** Création d'une disponibilité. */
    public function store(Request $request)
    {
        $request->validate([
            'jour' => 'required|string',
            'creneaux' => 'nullable|array',
        ]);

        $disponibilite = Disponibilite::create([
            'user_id' => $request->user()->id,
            'jour' => $request->jour,
            'creneaux' => $request->creneaux ?? [],
        ]);

        return response()->json([
            'message' => 'Disponibilité créée',
            'disponibilite' => new DisponibiliteResource($disponibilite),
        ], 201);
    }
}
