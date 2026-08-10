<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PublicationCommentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $auteur = $this->user;

        return [
            'id' => $this->id,
            'publicationId' => $this->publication_id,
            'auteur' => [
                'id' => $this->user_id,
                'nom' => $auteur?->nom,
                'prenom' => $auteur?->prenom,
                'photo' => $auteur?->photo_url,
            ],
            'contenu' => $this->contenu,
            'creeLe' => $this->created_at,
        ];
    }
}