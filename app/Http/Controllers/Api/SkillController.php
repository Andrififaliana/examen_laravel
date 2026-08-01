<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CompetenceResource;
use App\Models\Skill;
use Illuminate\Http\Request;

class SkillController extends Controller
{
    public function index()
    {
        return CompetenceResource::collection(Skill::with(['user', 'category'])->get());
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
            'userId' => 'required|exists:users,id',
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

        $skill = Skill::create([
            'nom' => $request->nom,
            'niveau' => $niveau,
            'type' => $type,
            'user_id' => $request->userId,
            'category_id' => $request->categorieId,
        ]);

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
        $skill->delete();

        return response()->json([
            'message' => 'Compétence supprimée',
        ]);
    }
}
