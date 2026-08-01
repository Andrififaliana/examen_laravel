<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /** Notifications de l'utilisateur connecté. */
    public function index(Request $request)
    {
        $notifications = Notification::with(['user'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        return NotificationResource::collection($notifications);
    }

    /** Marque une notification comme lue (PATCH /notifications/{id}/lue). */
    public function markRead(Request $request, $id)
    {
        $notification = Notification::findOrFail($id);

        // Un utilisateur ne peut marquer que ses propres notifications.
        if ($notification->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $notification->lu = true;
        $notification->save();

        return new NotificationResource($notification);
    }

    public function store(Request $request)
    {
        $request->validate([
            'userId' => 'required|exists:users,id',
            'message' => 'required|string',
            'lu' => 'boolean',
        ]);

        $notification = Notification::create([
            'user_id' => $request->userId,
            'message' => $request->message,
            'lu' => $request->lu ?? false,
        ]);

        return response()->json([
            'message' => 'Notification créée',
            'notification' => new NotificationResource($notification),
        ], 201);
    }

    public function show($id)
    {
        $notification = Notification::with(['user'])->findOrFail($id);

        return new NotificationResource($notification);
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
