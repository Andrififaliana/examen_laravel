<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EchangeResource;
use App\Models\Exchange;
use Illuminate\Http\Request;

class ExchangeController extends Controller
{
    public function index()
    {
        return EchangeResource::collection(Exchange::with(['requester', 'expert', 'skill'])->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'demandeurId' => 'required|exists:users,id',
            'expertId' => 'required|exists:users,id',
            'competenceId' => 'required|exists:skills,id',
            'date' => 'nullable|date',
            'statut' => 'required|in:en_attente,accepte,termine,annule,EN_ATTENTE,ACCEPTE,TERMINE,REFUSE',
        ]);

        $statut = EchangeResource::statutFrToBd($request->statut);

        $exchange = Exchange::create([
            'requester_id' => $request->demandeurId,
            'expert_id' => $request->expertId,
            'skill_id' => $request->competenceId,
            'date_echange' => $request->date,
            'statut' => $statut,
        ]);

        return response()->json([
            'message' => 'Échange créé',
            'exchange' => new EchangeResource($exchange),
        ], 201);
    }

    public function show($id)
    {
        $exchange = Exchange::with(['requester', 'expert', 'skill'])->findOrFail($id);

        return new EchangeResource($exchange);
    }

    /** Mise à jour du statut (PATCH /echanges/{id}) — réservée aux participants. */
    public function update(Request $request, $id)
    {
        $exchange = Exchange::findOrFail($id);

        $userId = $request->user()->id;
        if ($exchange->requester_id !== $userId && $exchange->expert_id !== $userId) {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $request->validate([
            'statut' => 'required|in:en_attente,accepte,planifie,en_cours,termine,annule,EN_ATTENTE,ACCEPTE,TERMINE,REFUSE',
        ]);

        $exchange->statut = EchangeResource::statutFrToBd($request->statut);
        $exchange->save();

        return new EchangeResource($exchange);
    }

    public function destroy(Request $request, $id)
    {
        $exchange = Exchange::findOrFail($id);

        $userId = $request->user()->id;
        if ($exchange->requester_id !== $userId && $exchange->expert_id !== $userId && $request->user()->role !== 'ADMIN') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $exchange->delete();

        return response()->json([
            'message' => 'Échange supprimé',
        ]);
    }
}
