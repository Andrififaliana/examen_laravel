<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Exchange;
use Illuminate\Http\Request;

class ExchangeController extends Controller
{
    public function index()
    {
        return Exchange::with(['requester', 'expert', 'skill'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'requester_id' => 'required|exists:users,id',
            'expert_id' => 'required|exists:users,id',
            'skill_id' => 'required|exists:skills,id',
            'date_echange' => 'nullable|date',
            'statut' => 'required|in:EN_ATTENTE,ACCEPTE,REFUSE,TERMINE',
        ]);

        $exchange = Exchange::create($request->all());

        return response()->json([
            'message' => 'Échange créé',
            'exchange' => $exchange,
        ], 201);
    }

    public function show($id)
    {
        $exchange = Exchange::with(['requester', 'expert', 'skill'])->findOrFail($id);

        return $exchange;
    }

    public function update(Request $request, $id)
    {
        $exchange = Exchange::findOrFail($id);

        $request->validate([
            'requester_id' => 'required|exists:users,id',
            'expert_id' => 'required|exists:users,id',
            'skill_id' => 'required|exists:skills,id',
            'date_echange' => 'nullable|date',
            'statut' => 'required|in:EN_ATTENTE,ACCEPTE,REFUSE,TERMINE',
        ]);

        $exchange->update($request->all());

        return response()->json([
            'message' => 'Échange mis à jour',
            'exchange' => $exchange,
        ]);
    }

    public function destroy($id)
    {
        $exchange = Exchange::findOrFail($id);

        $exchange->delete();

        return response()->json([
            'message' => 'Échange supprimé',
        ]);
    }
}