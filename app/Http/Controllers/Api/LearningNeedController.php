<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LearningNeed;
use Illuminate\Http\Request;

class LearningNeedController extends Controller
{
    public function index()
    {
        return LearningNeed::with(['user', 'skill'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'skill_id' => 'required|exists:skills,id',
            'objectif' => 'nullable|string',
            'statut' => 'required|in:EN_ATTENTE,ANNULE,SATISFAIT',
        ]);

        $need = LearningNeed::create($request->all());

        return response()->json([
            'message' => 'Besoin d\'apprentissage créé',
            'learning_need' => $need,
        ], 201);
    }

    public function show($id)
    {
        $need = LearningNeed::with(['user', 'skill'])->findOrFail($id);

        return $need;
    }

    public function update(Request $request, $id)
    {
        $need = LearningNeed::findOrFail($id);

        $request->validate([
            'user_id' => 'required|exists:users,id',
            'skill_id' => 'required|exists:skills,id',
            'objectif' => 'nullable|string',
            'statut' => 'required|in:EN_ATTENTE,ANNULE,SATISFAIT',
        ]);

        $need->update($request->all());

        return response()->json([
            'message' => 'Besoin d\'apprentissage mis à jour',
            'learning_need' => $need,
        ]);
    }

    public function destroy($id)
    {
        $need = LearningNeed::findOrFail($id);

        $need->delete();

        return response()->json([
            'message' => 'Besoin d\'apprentissage supprimé',
        ]);
    }
}