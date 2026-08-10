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
use App\Http\Controllers\Api\DemandeController;
use App\Http\Controllers\Api\FavoriController;
use App\Http\Controllers\Api\DisponibiliteController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\PublicationController;
use App\Http\Controllers\Api\PublicationReactionController;
use App\Http\Controllers\Api\PublicationCommentController;

// ---------------------------------------------------------------------------
// Routes publiques (lecture) — pages publiques du frontend (/recherche,
// /profil/[id]) : consultation des utilisateurs, catégories et compétences.
// ---------------------------------------------------------------------------
Route::get('/users', [UserController::class, 'index']);
Route::get('/users/{id}', [UserController::class, 'show']);
Route::get('/users/{id}/competences', [SkillController::class, 'byUser']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/competences', [SkillController::class, 'index']);
Route::get('/competences/flux', [SkillController::class, 'flux']);
Route::get('/competences/{id}', [SkillController::class, 'show']);

// ---- Fil d'actualité (lecture publique) ----
Route::get('/publications', [PublicationController::class, 'index']);
Route::get('/publications/{id}/commentaires', [PublicationCommentController::class, 'index']);

// Authentification (publique)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ---------------------------------------------------------------------------
// Routes protégées (authentification Sanctum)
// ---------------------------------------------------------------------------
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // ---- Utilisateurs : mutations ----
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::patch('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);

    // ---- Catégories : mutations ----
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::get('/categories/{id}', [CategoryController::class, 'show']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    // ---- Compétences : mutations ----
    Route::post('/competences', [SkillController::class, 'store']);
    Route::delete('/competences/{id}', [SkillController::class, 'destroy']);

    // ---- Fil d'actualité : publications, réactions, commentaires ----
    Route::post('/publications', [PublicationController::class, 'store']);
    Route::delete('/publications/{id}', [PublicationController::class, 'destroy']);
    Route::post('/publications/{id}/reactions', [PublicationReactionController::class, 'toggle']);
    Route::post('/publications/{id}/commentaires', [PublicationCommentController::class, 'store']);
    Route::delete('/commentaires/{id}', [PublicationCommentController::class, 'destroy']);

    // ---- Besoins d'apprentissage ----
    Route::get('/besoins', [LearningNeedController::class, 'index']);
    Route::post('/besoins', [LearningNeedController::class, 'store']);

    // ---- Demandes d'échange ----
    Route::get('/demandes', [DemandeController::class, 'index']);
    Route::post('/demandes', [DemandeController::class, 'store']);

    // ---- Échanges ----
    Route::get('/echanges', [ExchangeController::class, 'index']);
    Route::post('/echanges', [ExchangeController::class, 'store']);
    Route::get('/echanges/{id}', [ExchangeController::class, 'show']);
    Route::patch('/echanges/{id}', [ExchangeController::class, 'update']);
    Route::put('/echanges/{id}', [ExchangeController::class, 'update']);
    Route::delete('/echanges/{id}', [ExchangeController::class, 'destroy']);

    // ---- Messages liés à un échange ----
    Route::get('/echanges/{id}/messages', [MessageController::class, 'byExchange']);
    Route::post('/echanges/{id}/messages', [MessageController::class, 'store']);

    // ---- Galerie d'un échange ----
    Route::get('/echanges/{id}/galerie', [ExchangeImageController::class, 'byExchange']);

    // ---- Avis ----
    Route::get('/avis', [ReviewController::class, 'index']);
    Route::post('/avis', [ReviewController::class, 'store']);

    // ---- Favoris ----
    Route::get('/favoris', [FavoriController::class, 'index']);
    Route::post('/favoris', [FavoriController::class, 'store']);
    Route::delete('/favoris/{id}', [FavoriController::class, 'destroy']);

    // ---- Disponibilités ----
    Route::get('/users/{id}/disponibilites', [DisponibiliteController::class, 'byUser']);
    Route::post('/disponibilites', [DisponibiliteController::class, 'store']);

    // ---- Notifications ----
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/lue', [NotificationController::class, 'markRead']);

    // ---- Statistiques admin ----
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/stats', [StatsController::class, 'index']);
    });
});
