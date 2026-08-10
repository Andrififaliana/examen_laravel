<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicationResource;
use App\Models\Publication;
use App\Models\PublicationImage;
use App\Models\PublicationReaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PublicationController extends Controller
{
    /** Applique les compteurs (réactions + commentaires) à une requête. */
    private function avecCompteurs($query)
    {
        return $query->withCount([
            'commentaires',
            'reactions as reaction_encourage_count' => function ($q) {
                $q->where('type_reaction', PublicationReaction::TYPE_ENCOURAGER);
            },
            'reactions as reaction_adore_count' => function ($q) {
                $q->where('type_reaction', PublicationReaction::TYPE_ADORER);
            },
        ]);
    }

    /** Fil d'actualité : publications récentes (lecture publique). */
    public function index(Request $request)
    {
        $publications = $this->avecCompteurs(
            Publication::with(['user', 'images'])->latest('created_at')
        )->paginate(20);

        // Réaction de l'utilisateur connecté sur chaque publication (évite le N+1).
        $page = $publications->items();
        $me = $request->user();
        if ($me && count($page) > 0) {
            $mesReactions = PublicationReaction::whereIn('publication_id', collect($page)->pluck('id'))
                ->where('user_id', $me->id)
                ->pluck('type_reaction', 'publication_id');

            foreach ($page as $publication) {
                $publication->ma_reaction = $mesReactions[$publication->id] ?? null;
            }
        }

        return PublicationResource::collection($publications);
    }

    /** Publier un message (avec photos éventuelles) sur le fil (authentifié). */
    public function store(Request $request)
    {
        $request->validate([
            'contenu' => 'required|string|max:2000',
            'images' => 'array|max:6',
            'images.*' => 'image|mimes:jpeg,png,webp,gif|max:5120',
        ]);

        $publication = Publication::create([
            'user_id' => $request->user()->id,
            'contenu' => $request->contenu,
        ]);

        // Enregistre les photos jointes sur le disque « public », dans l'ordre.
        foreach ($request->file('images', []) as $position => $image) {
            $nom = 'img-' . Str::random(16) . '.' . $image->getClientOriginalExtension();

            PublicationImage::create([
                'publication_id' => $publication->id,
                'chemin' => $image->storeAs(
                    "publications/{$publication->id}",
                    $nom,
                    'public'
                ),
                'position' => $position,
            ]);
        }

        $publication = $this->avecCompteurs(
            Publication::with('images')->whereKey($publication->id)
        )->first();
        $publication->ma_reaction = null;

        return (new PublicationResource($publication))
            ->response()
            ->setStatusCode(201);
    }

    /** Supprimer sa propre publication (ou celle de n'importe qui en tant qu'admin). */
    public function destroy(Request $request, $id)
    {
        $publication = Publication::findOrFail($id);

        if ($publication->user_id !== $request->user()->id && $request->user()->role !== 'ADMIN') {
            abort(403, 'Action non autorisée.');
        }

        // Nettoie les fichiers physiques avant suppression (cascade en base).
        if ($publication->images->isNotEmpty()) {
            Storage::disk('public')->deleteDirectory("publications/{$publication->id}");
        }

        $publication->delete();

        return response()->json(['message' => 'Publication supprimée']);
    }
}