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
}
