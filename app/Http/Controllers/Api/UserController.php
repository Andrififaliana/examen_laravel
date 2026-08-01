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
        $users = User::all();
        // Pré-charge en masse les agrégats (note moyenne, nb d'avis, nb
        // d'échanges) : élimine le N+1 de cette route (34 requêtes → 3).
        User::prechargeAgregats($users);

        return UserResource::collection($users);
    }

    /** Profil public enrichi (compétences, besoins, avis reçus). */
    public function show($id)
    {
        $user = User::findOrFail($id);

        return new UserProfilResource($user);
    }

    /** Modification d'un utilisateur (profil ou admin). */
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        // Seul l'utilisateur concerné (ou un admin) peut modifier un profil.
        if ($request->user()->id !== (int) $id && $request->user()->role !== 'ADMIN') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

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

    /** Suppression d'un utilisateur (admin uniquement). */
    public function destroy(Request $request, $id)
    {
        if ($request->user()->role !== 'ADMIN') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'message' => 'Utilisateur supprimé',
        ]);
    }
}
