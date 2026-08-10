<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CompetenceResource;
use App\Http\Resources\FluxCompetenceResource;
use App\Models\LearningNeed;
use App\Models\Skill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SkillController extends Controller
{
    public function index()
    {
        return CompetenceResource::collection(Skill::with(['user', 'category'])->get());
    }

    /** Fil des compétences (page /fil) : moins récentes avec l'auteur embarqué. */
    public function flux()
    {
        $skills = Skill::with(['user', 'category'])
            ->latest('created_at')
            ->limit(100)
            ->get();

        return FluxCompetenceResource::collection($skills);
    }

    /** Compétences d'un utilisateur donné (GET /users/{id}/competences). */
    public function byUser($userId)
    {
        $skills = Skill::with(['user', 'category'])
            ->where('user_id', $userId)
            ->get();

        return CompetenceResource::collection($skills);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:100',
            'niveau' => 'required|in:Débutant,Intermédiaire,Expert,DEBUTANT,INTERMEDIAIRE,EXPERT',
            'type' => 'required|in:offre,demande,OFFRE,DEMANDE',
            'categorieId' => 'required|exists:categories,id',
        ]);

        // Normalisation vers les valeurs PostgreSQL (enums en anglais)
        $niveau = strtoupper(match ($request->niveau) {
            'Débutant' => 'DEBUTANT',
            'Intermédiaire' => 'INTERMEDIAIRE',
            'Expert' => 'EXPERT',
            default => $request->niveau,
        });
        $type = strtoupper($request->type);

        // Transaction : la compétence et son besoin (si DEMANDE) doivent être
        // créés atomiquement — pas de compétence DEMANDE orpheline sans besoin.
        $skill = DB::transaction(function () use ($request, $niveau, $type) {
            $skill = Skill::create([
                'nom' => $request->nom,
                'niveau' => $niveau,
                'type' => $type,
                'user_id' => $request->user()->id,
                'category_id' => $request->categorieId,
            ]);

            // Une compétence de type DEMANDE EST un besoin d'apprentissage : on
            // crée automatiquement le besoin lié pour que « Mes besoins » reste cohérent.
            if ($type === 'DEMANDE') {
                LearningNeed::create([
                    'user_id' => $skill->user_id,
                    'skill_id' => $skill->id,
                    'objectif' => $request->description ?: 'Je souhaite apprendre cette compétence.',
                    'statut' => 'EN_ATTENTE',
                ]);
            }

            return $skill;
        });

        return response()->json([
            'message' => 'Compétence créée',
            'skill' => new CompetenceResource($skill),
        ], 201);
    }

    public function show($id)
    {
        $skill = Skill::with(['user', 'category'])->findOrFail($id);

        return new CompetenceResource($skill);
    }

    public function destroy($id)
    {
        $skill = Skill::findOrFail($id);

        // Suppression atomique : les besoins liés (FK learning_needs.skill_id
        // sans cascade) puis la compétence — jamais de DEMANDE orpheline.
        DB::transaction(function () use ($skill) {
            LearningNeed::where('skill_id', $skill->id)->delete();
            $skill->delete();
        });

        return response()->json([
            'message' => 'Compétence supprimée',
        ]);
    }
}
