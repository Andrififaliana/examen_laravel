<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DemandeEchangeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'demandeurId' => $this->demandeur_id,
            'expertId' => $this->expert_id,
            'competenceId' => $this->competence_id,
            'message' => $this->message,
            'dateProposee' => $this->date_proposee,
            'statut' => $this->statut,
            'creeLe' => $this->created_at,
        ];
    }
}
