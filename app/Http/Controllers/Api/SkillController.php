<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Skill;
use Illuminate\Http\Request;

class SkillController extends Controller
{
    public function index()
    {
        return Skill::with(['user', 'category'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:100',
            'niveau' => 'required|in:DEBUTANT,INTERMEDIAIRE,EXPERT',
            'type' => 'required|in:DEMANDE,OFFRE',
            'user_id' => 'required|exists:users,id',
            'category_id' => 'required|exists:categories,id',
        ]);

        $skill = Skill::create($request->all());

        return response()->json([
            'message' => 'Compétence créée',
            'skill' => $skill,
        ], 201);
    }

    public function show($id)
    {
        $skill = Skill::with(['user', 'category'])->findOrFail($id);

        return $skill;
    }

    public function update(Request $request, $id)
    {
        $skill = Skill::findOrFail($id);

        $request->validate([
            'nom' => 'required|string|max:100',
            'niveau' => 'required|in:DEBUTANT,INTERMEDIAIRE,EXPERT',
            'type' => 'required|in:DEMANDE,OFFRE',
            'user_id' => 'required|exists:users,id',
            'category_id' => 'required|exists:categories,id',
        ]);

        $skill->update($request->all());

        return response()->json([
            'message' => 'Compétence mise à jour',
            'skill' => $skill,
        ]);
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