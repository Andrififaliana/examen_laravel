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
         <label for="">mail</label>
        <input type="text" name="mail">
       </div>
        <div>
         <label for="">password</label>
        <input type="text" name="motdepasse">
       </div>
       <button type='submit'>Enregistrer</button>
    </form>
</body>
</html>