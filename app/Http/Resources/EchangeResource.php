<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EchangeResource extends JsonResource
{
    /** Traduit le statut Eloquent vers le statut frontend. */
    public static function statutFr(string $statut): string
    {
        return match ($statut) {
            'EN_ATTENTE' => 'en_attente',
            'ACCEPTE' => 'accepte',
            'PLANIFIE' => 'planifie',
            'EN_COURS' => 'en_cours',
            'TERMINE' => 'termine',
            'ANNULE', 'REFUSE' => 'annule',
            default => 'en_attente',
        };
    }

    /** Traduit un statut frontend vers la valeur PostgreSQL (inverse de statutFr). */
    public static function statutFrToBd(string $statut): string
    {
        return match ($statut) {
            'en_attente' => 'EN_ATTENTE',
            'accepte' => 'ACCEPTE',
            'planifie' => 'PLANIFIE',
            'en_cours' => 'EN_COURS',
            'termine' => 'TERMINE',
            'annule' => 'ANNULE',
            'refuse' => 'REFUSE',
            default => $statut,
        };
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'demandeurId' => $this->requester_id,
            'expertId' => $this->expert_id,
            'competenceId' => $this->skill_id,
            'date' => $this->date_echange,
            'heure' => null,
            'mode' => 'presentiel',
            'statut' => self::statutFr($this->statut),
            'creeLe' => $this->created_at,
        ];
    }
}
