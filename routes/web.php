<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\Authcontrollers;

Route::get('/', function () {
    return view('welcome');
});

// Service des images uploadées (photos des publications). Le disk « public »
// (storage/app/public) est monté via un volume Docker : on le sert nous-mêmes,
// sans dépendre d'un lien symbolique public/storage.
Route::get('/storage/{fichier}', function (string $fichier) {
    if (preg_match('/^publications\/\d+\/[\w.\-]+$/', $fichier) !== 1) {
        abort(404);
    }

    $disk = Storage::disk('public');
    if (! $disk->exists($fichier)) {
        abort(404);
    }

    return response()->file($disk->path($fichier), [
        'Cache-Control' => 'public, max-age=86400',
    ]);
})->where('fichier', '.*');

Route::get('/viewregister', [Authcontrollers::class, 'viewregister']);
Route::get('/viewlogin', [Authcontrollers::class, 'viewlogin']);
Route::post('/saveregister', [Authcontrollers::class, 'savecompte']);
Route::post('/loginuser', [Authcontrollers::class, 'logincompte']);
Route::get('/hello', function () {
    return view('Hi');
});

