<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PublicationGalerieResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'echangeId' => $this->exchange_id,
            'auteurId' => $this->user_id,
            'imageUrl' => $this->image_url,
            'description' => $this->description,
            'publieLe' => $this->created_at,
        ];
    }
}
