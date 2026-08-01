<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index()
    {
        return Message::with(['sender', 'receiver'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'sender_id' => 'required|exists:users,id',
            'receiver_id' => 'required|exists:users,id',
            'contenu' => 'required|string',
            'lu' => 'boolean',
        ]);

        $message = Message::create($request->all());

        return response()->json([
            'message' => 'Message créé',
            'message_data' => $message,
        ], 201);
    }

    public function show($id)
    {
        $message = Message::with(['sender', 'receiver'])->findOrFail($id);

        return $message;
    }

    public function update(Request $request, $id)
    {
        $message = Message::findOrFail($id);

        $request->validate([
            'sender_id' => 'required|exists:users,id',
            'receiver_id' => 'required|exists:users,id',
            'contenu' => 'required|string',
            'lu' => 'boolean',
        ]);

        $message->update($request->all());

        return response()->json([
            'message' => 'Message mis à jour',
            'message_data' => $message,
        ]);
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