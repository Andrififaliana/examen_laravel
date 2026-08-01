<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MessageResource;
use App\Models\Exchange;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /** Messages d'un échange donné (GET /echanges/{id}/messages). */
    public function byExchange($exchangeId)
    {
        $exchange = Exchange::findOrFail($exchangeId);

        $messages = Message::with(['sender', 'receiver'])
            ->where(function ($q) use ($exchange) {
                $q->where('sender_id', $exchange->requester_id)
                  ->where('receiver_id', $exchange->expert_id);
            })
            ->orWhere(function ($q) use ($exchange) {
                $q->where('sender_id', $exchange->expert_id)
                  ->where('receiver_id', $exchange->requester_id);
            })
            ->orderBy('created_at')
            ->get();

        // On renseigne l'échange pour chaque message (attribut non persistant).
        $messages->each(function ($m) use ($exchangeId) {
            $m->echange_id = (int) $exchangeId;
        });

        return MessageResource::collection($messages);
    }

    /** Envoi d'un message dans un échange (POST /echanges/{id}/messages). */
    public function store(Request $request, $exchangeId)
    {
        $request->validate([
            'contenu' => 'required|string',
        ]);

        $exchange = Exchange::findOrFail($exchangeId);
        $senderId = $request->user()->id;
        $receiverId = $exchange->requester_id === $senderId
            ? $exchange->expert_id
            : $exchange->requester_id;

        $message = Message::create([
            'sender_id' => $senderId,
            'receiver_id' => $receiverId,
            'contenu' => $request->contenu,
            'lu' => false,
        ]);

        $message->echange_id = (int) $exchangeId;

        return response()->json([
            'message' => 'Message créé',
            'message_data' => new MessageResource($message),
        ], 201);
    }

    public function index()
    {
        return MessageResource::collection(Message::with(['sender', 'receiver'])->get());
    }

    public function show($id)
    {
        $message = Message::with(['sender', 'receiver'])->findOrFail($id);

        return new MessageResource($message);
    }

    public function destroy($id)
    {
        $message = Message::findOrFail($id);
        $message->delete();

        return response()->json([
            'message' => 'Message supprimé',
        ]);
    }
}
