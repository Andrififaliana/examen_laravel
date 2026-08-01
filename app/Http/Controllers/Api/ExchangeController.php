<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EchangeResource;
use App\Models\Exchange;
use App\Models\Message;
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
            'expertId' => 'required|exists:users,id',
            'competenceId' => 'required|exists:skills,id',
            'date' => 'nullable|date',
            'message' => 'nullable|string',
            'statut' => 'sometimes|in:en_attente,accepte,planifie,en_cours,termine,annule,EN_ATTENTE,ACCEPTE,PLANIFIE,EN_COURS,TERMINE,REFUSE,ANNULE',
        ]);

        $statut = EchangeResource::statutFrToBd($request->statut ?? 'en_attente');

        $exchange = Exchange::create([
            'requester_id' => $request->user()->id,
            'expert_id' => $request->expertId,
            'skill_id' => $request->competenceId,
            'date_echange' => $request->date,
            'statut' => $statut,
        ]);

        if ($request->filled('message')) {
            Message::create([
                'sender_id' => $exchange->requester_id,
                'receiver_id' => $exchange->expert_id,
                'contenu' => $request->message,
                'lu' => false,
            ]);
        }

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
            'statut' => 'required|in:en_attente,accepte,planifie,en_cours,termine,annule,EN_ATTENTE,ACCEPTE,PLANIFIE,EN_COURS,TERMINE,REFUSE,ANNULE',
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
