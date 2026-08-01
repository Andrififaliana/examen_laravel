<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategorieResource;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return CategorieResource::collection(Category::all());
    }

    public function store(Request $request)
    {
        if ($request->user()->role !== 'ADMIN') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $request->validate([
            'nom' => 'required|string|max:100',
            'description' => 'nullable|string',
        ]);

        $category = Category::create($request->all());

        return response()->json([
            'message' => 'Catégorie créée',
            'category' => new CategorieResource($category),
        ], 201);
    }

    public function show($id)
    {
        $category = Category::findOrFail($id);

        return new CategorieResource($category);
    }

    public function update(Request $request, $id)
    {
        if ($request->user()->role !== 'ADMIN') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $category = Category::findOrFail($id);

        $request->validate([
            'nom' => 'required|string|max:100',
            'description' => 'nullable|string',
        ]);

        $category->update($request->all());

        return response()->json([
            'message' => 'Catégorie mise à jour',
            'category' => new CategorieResource($category),
        ]);
    }

    public function destroy(Request $request, $id)
    {
        if ($request->user()->role !== 'ADMIN') {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $category = Category::findOrFail($id);

        $category->delete();

        return response()->json([
            'message' => 'Catégorie supprimée',
        ]);
    }
}
