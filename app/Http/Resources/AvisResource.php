<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AvisResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $type = 'neutre';
        if ($this->note >= 4) $type = 'positif';
        elseif ($this->note <= 2) $type = 'negatif';

        // La table `reviews` ne stocke pas directement la personne notée :
        // on la déduit de l'échange (le partenaire de l'auteur).
        $utilisateurNoteId = $this->utilisateur_note_id ?? null;
        if ($utilisateurNoteId === null && $this->relationLoaded('exchange')) {
            $echange = $this->exchange;
            if ($echange) {
                $utilisateurNoteId = $echange->requester_id === $this->auteur_id
                    ? $echange->expert_id
                    : $echange->requester_id;
            }
        }

        return [
            'id' => $this->id,
            'auteurId' => $this->auteur_id,
            'utilisateurNoteId' => $utilisateurNoteId,
            'echangeId' => $this->exchange_id,
            'note' => $this->note,
            'commentaire' => $this->commentaire,
            'type' => $type,
            'creeLe' => $this->created_at,
        ];
    }
}
