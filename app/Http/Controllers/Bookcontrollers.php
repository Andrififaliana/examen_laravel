<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use  App\Models\Book;
use  App\Models\User;


class Bookcontrollers extends Controller
{
    //
    public function view_bookajout(){
        return view('Book');
    }
    public function ajout_book(Request $request){
        $request->validate([
            'tittle'=>'required',
            'auteur'=>'required',
        ]);
        
 
    $book = new book();
    $book->tittle=$request->tittle;
    $book->auteur=$request->auteur;
    $book->save();
    return redirect('/viewajout')->with('status','la nouvelle book a ete bien ajoute avec success');
}

}
