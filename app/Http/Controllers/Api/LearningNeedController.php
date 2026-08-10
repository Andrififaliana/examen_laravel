<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BesoinResource;
use App\Models\LearningNeed;
use Illuminate\Http\Request;

class LearningNeedController extends Controller
{
    public function index()
    {
        return BesoinResource::collection(LearningNeed::with(['user', 'skill'])->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'userId' => 'required|exists:users,id',
            'competenceId' => 'required|exists:skills,id',
            'objectif' => 'nullable|string',
            'statut' => 'required|in:en_attente,satisfait,annule,EN_ATTENTE,SATISFAIT,ANNULE',
        ]);

        $statut = match ($request->statut) {
            'en_attente' => 'EN_ATTENTE',
            'satisfait' => 'SATISFAIT',
            'annule' => 'ANNULE',
            default => $request->statut,
        };

        $need = LearningNeed::create([
            'user_id' => $request->userId,
            'skill_id' => $request->competenceId,
            'objectif' => $request->objectif,
            'statut' => $statut,
        ]);

        return response()->json([
            'message' => "Besoin d'apprentissage créé",
            'learning_need' => new BesoinResource($need->load('skill')),
        ], 201);
    }
}
