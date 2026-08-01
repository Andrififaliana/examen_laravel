<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserProfilResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /** Liste de tous les utilisateurs. */
    public function index()
    {
        return UserResource::collection(User::all());
    }

    /** Profil public enrichi (compétences, besoins, avis reçus). */
    public function show($id)
    {
        $user = User::findOrFail($id);

        return new UserProfilResource($user);
    }

    /** Modification d'un utilisateur. */
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'nom' => 'sometimes|string|max:100',
            'prenom' => 'sometimes|string|max:100',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'biographie' => 'nullable|string',
            'photo_url' => 'nullable|string',
        ]);

        $user->update($request->only(['nom', 'prenom', 'email', 'biographie', 'photo_url']));

        return new UserResource($user);
    }

    /** Suppression d'un utilisateur. */
    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'message' => 'Utilisateur supprimé',
        ]);
    }
}
