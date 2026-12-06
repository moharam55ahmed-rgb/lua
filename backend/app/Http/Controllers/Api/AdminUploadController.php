<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminUploadController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,webp,svg|max:8192',
            'folder' => 'nullable|string|in:cars,services,brands,site,general',
        ]);

        $folder = $request->input('folder', 'general');
        $path = $request->file('file')->store("uploads/{$folder}", 'public');

        return response()->json([
            'path' => $path,
            'url' => asset('storage/' . $path),
        ], 201);
    }
}
