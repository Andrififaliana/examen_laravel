<?php

use App\Http\Controllers\ProfileController;

use App\Http\Controllers\AuthControllers;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/viewregister',[AuthControllers::class,'viewregister']);
Route::get('/viewlogin',[AuthControllers::class,'viewlogin']);
Route::post('/saveregister',[AuthControllers::class,'savecompte']);
Route::post('/loginuser',[AuthControllers::class,'logincompte']);
Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/hi', function () {
    return view('Hi');
})->name('hello');
});

require __DIR__.'/auth.php';
