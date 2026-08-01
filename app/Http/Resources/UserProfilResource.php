<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class UserProfilResource extends UserResource
{
    /**
     * Profil public enrichi : utilisateur + compétences + besoins + avis reçus.
     */
    public function toArray(Request $request): array
    {
        $data = parent::toArray($request);

        $data['competences'] = CompetenceResource::collection($this->competences()->get());
        // eager loading skill : chaque besoin embarque sa compétence (competenceNom).
        $data['besoins'] = BesoinResource::collection($this->besoins()->with('skill')->get());
        $data['avisRecus'] = AvisResource::collection($this->avisRecus());

        return $data;
    }
}
