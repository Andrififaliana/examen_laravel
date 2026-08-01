<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AvisResource;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index()
    {
        return AvisResource::collection(Review::with(['exchange', 'author'])->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'auteurId' => 'required|exists:users,id',
            'echangeId' => 'required|exists:exchanges,id',
            'note' => 'required|integer|between:1,5',
            'commentaire' => 'nullable|string',
        ]);

        $review = Review::create([
            'exchange_id' => $request->echangeId,
            'auteur_id' => $request->auteurId,
            'note' => $request->note,
            'commentaire' => $request->commentaire,
        ]);

        return response()->json([
            'message' => 'Avis créé',
            'review' => new AvisResource($review),
        ], 201);
    }
}
