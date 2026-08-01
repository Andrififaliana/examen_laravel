<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;


class UserController extends Controller
{


// afficher tous les utilisateurs

public function index()
{

return User::all();

}



// afficher un utilisateur

public function show($id)
{

return User::findOrFail($id);

}



// modifier un utilisateur

public function update(Request $request,$id)
{

$user = User::findOrFail($id);


$user->update($request->all());


return $user;

}



// supprimer un utilisateur

public function destroy($id)
{

$user = User::findOrFail($id);


$user->delete();


return response()->json([
    "message"=>"Utilisateur supprimé"
]);

}



}