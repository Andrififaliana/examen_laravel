<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BesoinResource extends JsonResource
{
    /** Traduit le statut Eloquent vers le statut frontend. */
    public static function statutFr(string $statut): string
    {
        return match ($statut) {
            'EN_ATTENTE' => 'en_attente',
            'SATISFAIT' => 'satisfait',
            'ANNULE' => 'annule',
            default => 'en_attente',
        };
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'competenceId' => $this->skill_id,
            'competenceNom' => $this->skill?->nom,
            'objectif' => $this->objectif,
            'niveauActuel' => null,
            'niveauSouhaite' => null,
            'statut' => self::statutFr($this->statut),
            'creeLe' => $this->created_at,
        ];
    }
}
