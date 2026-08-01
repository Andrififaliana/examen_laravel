<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index()
    {
        return Notification::with(['user'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'message' => 'required|string',
            'lu' => 'boolean',
        ]);

        $notification = Notification::create($request->all());

        return response()->json([
            'message' => 'Notification créée',
            'notification' => $notification,
        ], 201);
    }

    public function show($id)
    {
        $notification = Notification::with(['user'])->findOrFail($id);

        return $notification;
    }

    public function update(Request $request, $id)
    {
        $notification = Notification::findOrFail($id);

        $request->validate([
            'user_id' => 'required|exists:users,id',
            'message' => 'required|string',
            'lu' => 'boolean',
        ]);

        $notification->update($request->all());

        return response()->json([
            'message' => 'Notification mise à jour',
            'notification' => $notification,
        ]);
    }

    public function destroy($id)
    {
        $notification = Notification::findOrFail($id);

        $notification->delete();

        return response()->json([
            'message' => 'Notification supprimée',
        ]);
    }
}