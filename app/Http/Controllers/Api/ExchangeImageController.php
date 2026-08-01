<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ExchangeImage;
use Illuminate\Http\Request;

class ExchangeImageController extends Controller
{
    public function index()
    {
        return ExchangeImage::with(['exchange', 'user'])->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'exchange_id' => 'required|exists:exchanges,id',
            'user_id' => 'required|exists:users,id',
            'image_url' => 'required|string',
            'description' => 'nullable|string',
        ]);

        $image = ExchangeImage::create($request->all());

        return response()->json([
            'message' => 'Image d\'échange créée',
            'exchange_image' => $image,
        ], 201);
    }

    public function show($id)
    {
        $image = ExchangeImage::with(['exchange', 'user'])->findOrFail($id);

        return $image;
    }

    public function update(Request $request, $id)
    {
        $image = ExchangeImage::findOrFail($id);

        $request->validate([
            'exchange_id' => 'required|exists:exchanges,id',
            'user_id' => 'required|exists:users,id',
            'image_url' => 'required|string',
            'description' => 'nullable|string',
        ]);

        $image->update($request->all());

        return response()->json([
            'message' => 'Image d\'échange mise à jour',
            'exchange_image' => $image,
        ]);
    }

    public function destroy($id)
    {
        $image = ExchangeImage::findOrFail($id);

        $image->delete();

        return response()->json([
            'message' => 'Image d\'échange supprimée',
        ]);
    }
}