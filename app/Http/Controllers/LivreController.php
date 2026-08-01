<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
 use App\Models\livre;
class LivreController extends Controller
{
    //
    public function ajout_livre(Request $request){
        $request->validate([
        'tittre'=>'required',
        'auteur '=>'required',
        'description'=>'required',
        'prix'=>'required'
            
        ]);
        $livre= new livre();
        $livre->tittre=$request->tittre;
        $livre->auteur=$request->auteur;
        $livre->description=$request->description;
        $livre->prix=$request->prix;
        $livre->save();
        return redirect('/view-livre')->status('success','le livre a ete bien ajoutée');




    }
}
