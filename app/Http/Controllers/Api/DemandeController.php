<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DemandeEchangeResource;
use App\Models\DemandeEchange;
use Illuminate\Http\Request;

class DemandeController extends Controller
{
    /** Demandes de l'utilisateur connecté (reçues et envoyées). */
    public function index(Request $request)
    {
        $demandes = DemandeEchange::with(['demandeur', 'expert', 'competence'])
            ->where('demandeur_id', $request->user()->id)
            ->orWhere('expert_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        return DemandeEchangeResource::collection($demandes);
    }

    /** Création d'une demande d'échange. */
    public function store(Request $request)
    {
        $request->validate([
            'expertId' => 'required|exists:users,id',
            'competenceId' => 'required|exists:skills,id',
            'message' => 'nullable|string',
            'dateProposee' => 'nullable|date',
        ]);

        $demande = DemandeEchange::create([
            'demandeur_id' => $request->user()->id,
            'expert_id' => $request->expertId,
            'competence_id' => $request->competenceId,
            'message' => $request->message,
            'date_proposee' => $request->dateProposee,
            'statut' => 'en_attente',
        ]);

        return response()->json([
            'message' => 'Demande envoyée',
            'demande' => new DemandeEchangeResource($demande),
        ], 201);
    }
}
