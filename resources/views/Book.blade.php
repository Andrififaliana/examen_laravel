<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <h1 class="text-5xl font-bold text-blue-600">FORMULAIRE AJOUT</h1>
    @if(session('status'))
        <div>{{session('status')}}</div>
    @endif
    <ul>
        @foreach($errors->all() as $error)
                <li>{{$error}}</li>
        @endforeach
    </ul>
    <form action="/ajouter/traitement" method="POST">
        @csrf
       <div>
         <label for="" >Tittle</label>
        <input name="tittle" type="text">
       </div>
       <div>
         <label for="" >Auteur</label>
        <input name="auteur" type="text">
       </div>
         <button type="submit" >AJOUTER</button>
    </form>
  
    
</body>
</html>