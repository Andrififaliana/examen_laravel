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
            'creeLe' => $this->created_at,
        ];
    }
}