<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Authcontrollers;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/viewregister', [Authcontrollers::class, 'viewregister']);
Route::get('/viewlogin', [Authcontrollers::class, 'viewlogin']);
Route::post('/saveregister', [Authcontrollers::class, 'savecompte']);
Route::post('/loginuser', [Authcontrollers::class, 'logincompte']);
Route::get('/hello', function () {
    return view('Hi');
});

