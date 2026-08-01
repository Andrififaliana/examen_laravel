<?php

namespace App\Http\Controllers;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class Authcontrollers extends Controller
{
    public function viewregister()
    {
        return view('Register');
    }

    public function viewlogin()
    {
        return view('Inscription');
    }

    public function savecompte(Request $request)
    {
        $request->validate([
            'nom' => 'required',
            'prenom' => 'required',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6',
        ]);

        $user = new User();
        $user->nom = $request->nom;
        $user->prenom = $request->prenom;
        $user->email = $request->email;
        $user->password = Hash::make($request->password);
        $user->role = 'MEMBRE';

        if ($user->save()) {
            return redirect('/viewregister')->with('success', 'enregistrement reussi');
        }
    }

    public function logincompte(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $crdt = $request->only('email', 'password');

if (Auth::attempt($crdt)) {
            return redirect('/')->with('success', 'reussi!');
        }

        return redirect('/viewlogin')->with('error', 'erreur lors de la connexion');
    }
}