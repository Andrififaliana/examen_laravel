<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;


Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);



Route::get('/users',
[UserController::class,'index']);


Route::get('/users/{id}',
[UserController::class,'show']);


Route::put('/users/{id}',
[UserController::class,'update']);


Route::delete('/users/{id}',
[UserController::class,'destroy']);