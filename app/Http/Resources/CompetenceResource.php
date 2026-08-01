<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompetenceResource extends JsonResource
{
    /** Traduit un niveau Eloquent (DEBUTANT/...) vers le niveau frontend (Débutant/...). */
    public static function niveauFr(string $niveau): string
    {
        return match ($niveau) {
            'DEBUTANT' => 'Débutant',
            'INTERMEDIAIRE' => 'Intermédiaire',
            'EXPERT' => 'Expert',
            default => $niveau,
        };
    }

    /** Traduit un type Eloquent (OFFRE/DEMANDE) vers le type frontend (offre/demande). */
    public static function typeFr(string $type): string
    {
        return $type === 'OFFRE' ? 'offre' : 'demande';
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'categorieId' => $this->category_id,
            'nom' => $this->nom,
            'niveau' => self::niveauFr($this->niveau),
            'type' => self::typeFr($this->type),
            'description' => null,
            'disponibilite' => null,
            'creeLe' => $this->created_at,
        ];
    }
}
