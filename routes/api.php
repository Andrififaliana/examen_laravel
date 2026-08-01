<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\SkillController;
use App\Http\Controllers\Api\LearningNeedController;
use App\Http\Controllers\Api\ExchangeController;
use App\Http\Controllers\Api\ExchangeImageController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\NotificationController;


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


Route::get('/categories',
[CategoryController::class,'index']);


Route::post('/categories',
[CategoryController::class,'store']);


Route::get('/categories/{id}',
[CategoryController::class,'show']);


Route::put('/categories/{id}',
[CategoryController::class,'update']);


Route::delete('/categories/{id}',
[CategoryController::class,'destroy']);


Route::get('/skills',
[SkillController::class,'index']);


Route::post('/skills',
[SkillController::class,'store']);


Route::get('/skills/{id}',
[SkillController::class,'show']);


Route::put('/skills/{id}',
[SkillController::class,'update']);


Route::delete('/skills/{id}',
[SkillController::class,'destroy']);


Route::get('/learning_needs',
[LearningNeedController::class,'index']);


Route::post('/learning_needs',
[LearningNeedController::class,'store']);


Route::get('/learning_needs/{id}',
[LearningNeedController::class,'show']);


Route::put('/learning_needs/{id}',
[LearningNeedController::class,'update']);


Route::delete('/learning_needs/{id}',
[LearningNeedController::class,'destroy']);


Route::get('/exchanges',
[ExchangeController::class,'index']);


Route::post('/exchanges',
[ExchangeController::class,'store']);


Route::get('/exchanges/{id}',
[ExchangeController::class,'show']);


Route::put('/exchanges/{id}',
[ExchangeController::class,'update']);


Route::delete('/exchanges/{id}',
[ExchangeController::class,'destroy']);


Route::get('/exchange_images',
[ExchangeImageController::class,'index']);


Route::post('/exchange_images',
[ExchangeImageController::class,'store']);


Route::get('/exchange_images/{id}',
[ExchangeImageController::class,'show']);


Route::put('/exchange_images/{id}',
[ExchangeImageController::class,'update']);


Route::delete('/exchange_images/{id}',
[ExchangeImageController::class,'destroy']);


Route::get('/messages',
[MessageController::class,'index']);


Route::post('/messages',
[MessageController::class,'store']);


Route::get('/messages/{id}',
[MessageController::class,'show']);


Route::put('/messages/{id}',
[MessageController::class,'update']);


Route::delete('/messages/{id}',
[MessageController::class,'destroy']);


Route::get('/reviews',
[ReviewController::class,'index']);


Route::post('/reviews',
[ReviewController::class,'store']);


Route::get('/reviews/{id}',
[ReviewController::class,'show']);


Route::put('/reviews/{id}',
[ReviewController::class,'update']);


Route::delete('/reviews/{id}',
[ReviewController::class,'destroy']);


Route::get('/notifications',
[NotificationController::class,'index']);


Route::post('/notifications',
[NotificationController::class,'store']);


Route::get('/notifications/{id}',
[NotificationController::class,'show']);


Route::put('/notifications/{id}',
[NotificationController::class,'update']);


Route::delete('/notifications/{id}',
[NotificationController::class,'destroy']);