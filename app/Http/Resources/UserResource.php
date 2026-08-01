<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transforme un utilisateur Eloquent vers le type User du frontend
     * (camelCase, enums en français).
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'email' => $this->email,
            'photo' => $this->photo_url,
            'biographie' => $this->biographie,
            'localisation' => null,
            'centresInteret' => [],
            'role' => $this->role === 'ADMIN' ? 'admin' : 'user',
            'noteMoyenne' => $this->noteMoyenne(),
            'nbAvis' => $this->nbAvis(),
            'nbEchanges' => $this->nbEchanges(),
            'creeLe' => $this->created_at,
            'disponible' => true,
        ];
    }
}
