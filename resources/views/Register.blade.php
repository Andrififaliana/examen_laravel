<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <h1>REGISTER ACCOUNT</h1>
    @if(session('success'))
        <p>{{session('success')}}</p>
    @endif
<form action="/saveregister" method="POST">
        @csrf
       <div>
         <label for="">Nom</label>
        <input type="text" name="nom">
       </div>
        <div>
         <label for="">Prenom</label>
        <input type="text" name="prenom">
       </div>
        <div>
         <label for="">email</label>
        <input type="text" name="email">
       </div>
        <div>
         <label for="">password</label>
        <input type="password" name="password">
       </div>
       <button type='submit'>Enregistrer</button>
   </form>
</body>
</html>