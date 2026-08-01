<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'echangeId' => $this->echange_id,
            'expediteurId' => $this->sender_id,
            'contenu' => $this->contenu,
            'lu' => (bool) $this->lu,
            'creeLe' => $this->created_at,
        ];
    }
}
