<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicationCommentResource;
use App\Models\PublicationComment;
use Illuminate\Http\Request;

class PublicationCommentController extends Controller
{
    /** Commentaires d'une publication (lecture publique). */
    public function index($publicationId)
    {
        $commentaires = PublicationComment::with('user')
            ->where('publication_id', $publicationId)
            ->latest('created_at')
            ->get();

        return PublicationCommentResource::collection($commentaires);
    }

    /** Poster un commentaire sur une publication (authentifié). */
    public function store(Request $request, $publicationId)
    {
        $request->validate([
            'contenu' => 'required|string|max:1000',
        ]);

        $commentaire = PublicationComment::create([
            'publication_id' => $publicationId,
            'user_id' => $request->user()->id,
            'contenu' => $request->contenu,
        ]);
        $commentaire->load('user');

        return (new PublicationCommentResource($commentaire))
            ->response()
            ->setStatusCode(201);
    }

    /** Supprimer son propre commentaire (ou celui de n'importe qui en tant qu'admin). */
    public function destroy(Request $request, $id)
    {
        $commentaire = PublicationComment::findOrFail($id);

        if ($commentaire->user_id !== $request->user()->id && $request->user()->role !== 'ADMIN') {
            abort(403, 'Action non autorisée.');
        }

        $commentaire->delete();

        return response()->json(['message' => 'Commentaire supprimé']);
    }
}