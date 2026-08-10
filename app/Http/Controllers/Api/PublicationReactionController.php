<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Publication;
use App\Models\PublicationReaction;
use Illuminate\Http\Request;

class PublicationReactionController extends Controller
{
    /**
     * Bascule une réaction « encourager » / « adorer » sur une publication.
     * - Même réaction déjà posée → suppression.
     * - Autre réaction posée → changement de type.
     * - Aucune réaction → création.
     */
    public function toggle(Request $request, $id)
    {
        $request->validate([
            'type' => 'required|in:encourager,adorer',
        ]);

        $publication = Publication::findOrFail($id);
        $me = $request->user();
        $type = strtoupper($request->type); // ENCOURAGER | ADORER

        $reaction = PublicationReaction::where('publication_id', $publication->id)
            ->where('user_id', $me->id)
            ->first();

        if ($reaction && $reaction->type_reaction === $type) {
            $reaction->delete();
            $maReaction = null;
        } elseif ($reaction) {
            $reaction->update(['type_reaction' => $type]);
            $maReaction = $request->type;
        } else {
            PublicationReaction::create([
                'publication_id' => $publication->id,
                'user_id' => $me->id,
                'type_reaction' => $type,
            ]);
            $maReaction = $request->type;
        }

        return response()->json([
            'message' => 'Réaction mise à jour',
            'publicationId' => (int) $publication->id,
            'reactionEncourage' => PublicationReaction::where('publication_id', $publication->id)
                ->where('type_reaction', PublicationReaction::TYPE_ENCOURAGER)
                ->count(),
            'reactionAdore' => PublicationReaction::where('publication_id', $publication->id)
                ->where('type_reaction', PublicationReaction::TYPE_ADORER)
                ->count(),
            'maReaction' => $maReaction,
        ]);
    }
}