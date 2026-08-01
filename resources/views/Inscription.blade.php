<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <h1>LOG IN ACCOUNT</h1>
    @if(session('success'))
        <p>{{session('success')}}</p>
    @endif
    @if(session('error'))
        <p>{{session('error')}}</p>
    @endif
    <form action="/loginuser" method="POST">
        @csrf
        <div>
         <label for="">mail</label>
        <input type="text" name="mail">
       </div>
        <div>
         <label for="">password</label>
        <input type="text" name="motdepasse">
       </div>
       <button type='submit'>Log in</button>
    </form>
</body>
</html>