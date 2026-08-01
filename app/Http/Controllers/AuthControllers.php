<?php

namespace App\Http\Controllers;
use App\Models\Utilisateurs;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
class AuthControllers extends Controller
{
    //
    public function viewregister(){
        return view('Register');
    } 
     public function viewlogin(){
        return view('Inscription');
    }
    public function savecompte(Request $request){
        $request->validate([
            'nom'=>'required',
            'mail'=>'required',
            'motdepasse'=>'required'
        ]);
        $utilisateurs=new Utilisateurs();
        $utilisateurs->nom = $request->nom;
        $utilisateurs->mail = $request->mail;
        $utilisateurs->motdepasse = Hash::make($request->motdepasse);
        if ($utilisateurs->save()){
            return redirect('/viewregister')->with('success','enregistrement reussi');
        }
        

    }
    public function logincompte(Request $request){
         $request->validate([
            'mail'=>'required',
            'motdepasse'=>'required'
        ]);
        $crdt=$request->only('mail','motdepasse');
        if(Auth::attempt($crdt)){
            return redirect()->intended(route('hello'))->with('success','reussi!');;
        }
        return redirect('/viewlogin')->with('error','erreur lors de la connexion');

    }
}
