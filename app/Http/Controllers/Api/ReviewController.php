<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index()
    {
        return Review::with(['exchange', 'author'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'exchange_id' => 'required|exists:exchanges,id',
            'auteur_id' => 'required|exists:users,id',
            'note' => 'required|integer|between:1,5',
            'commentaire' => 'nullable|string',
        ]);

        $review = Review::create($request->all());

        return response()->json([
            'message' => 'Avis créé',
            'review' => $review,
        ], 201);
    }

    public function show($id)
    {
        $review = Review::with(['exchange', 'author'])->findOrFail($id);

        return $review;
    }

    public function update(Request $request, $id)
    {
        $review = Review::findOrFail($id);

        $request->validate([
            'exchange_id' => 'required|exists:exchanges,id',
            'auteur_id' => 'required|exists:users,id',
            'note' => 'required|integer|between:1,5',
            'commentaire' => 'nullable|string',
        ]);

        $review->update($request->all());

        return response()->json([
            'message' => 'Avis mis à jour',
            'review' => $review,
        ]);
    }

    public function destroy($id)
    {
        $review = Review::findOrFail($id);

        $review->delete();

        return response()->json([
            'message' => 'Avis supprimé',
        ]);
    }
}