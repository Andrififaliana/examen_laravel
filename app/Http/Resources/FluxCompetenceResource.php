<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FluxCompetenceResource extends JsonResource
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
            'categorieId' => $this->category_id,
            'categorie' => $this->category?->nom,
            'nom' => $this->nom,
            'niveau' => CompetenceResource::niveauFr($this->niveau),
            'type' => CompetenceResource::typeFr($this->type),
            'creeLe' => $this->created_at,
        ];
    }
}