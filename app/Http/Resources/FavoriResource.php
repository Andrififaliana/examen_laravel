<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FavoriResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'expertId' => $this->expert_id,
            // L'expert complet est embarqué (relation chargée par le contrôleur)
            // : le frontend n'a plus besoin de charger /users pour la jointure.
            'expert' => $this->expert ? new UserResource($this->expert) : null,
            'creeLe' => $this->created_at,
        ];
    }
}
