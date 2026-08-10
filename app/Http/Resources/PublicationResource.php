<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PublicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $auteur = $this->user;

        return [
            'id' => $this->id,
            'auteur' => [
                'id' => $this->user_id,
                'nom' => $auteur?->nom,
                'prenom' => $auteur?->prenom,
                'photo' => $auteur?->photo_url,
            ],
            'contenu' => $this->contenu,
            'reactionEncourage' => (int) ($this->reaction_encourage_count ?? 0),
            'reactionAdore' => (int) ($this->reaction_adore_count ?? 0),
            // Reaction de l'utilisateur connecté : null | 'encourager' | 'adorer'
            'maReaction' => $this->ma_reaction ? strtolower((string) $this->ma_reaction) : null,
            'nbCommentaires' => (int) ($this->commentaires_count ?? 0),
            // Les dates sortent du modèle en chaîne brute « Y-m-d H:i:s » (sans
            // fuseau, La $dates est ignoré en Laravel 12). On les sérialise donc
            // ici en ISO 8601 avec l'offset du fuseau de l'application (+03:00)
            // pour que `new Date(...)` du frontend soit sans ambiguïté.
            'creeLe' => \Illuminate\Support\Carbon::parse($this->created_at)->toIso8601String(),
            'images' => $this->whenLoaded('images', fn () => $this->images->map(
                fn ($image) => [
                    'id' => $image->id,
                    'url' => url('/storage/' . $image->chemin),
                    'position' => $image->position,
                ]
            )),
        ];
    }
}