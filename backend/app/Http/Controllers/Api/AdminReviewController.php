<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminReviewController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Review::with('vehicle:id,slug,name')
            ->latest('id')
            ->get()
            ->map(fn ($r) => $this->transformReview($r))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'author' => 'required|string|max:140',
            'author_en' => 'nullable|string|max:140',
            'city' => 'required|string|max:100',
            'city_en' => 'nullable|string|max:100',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'required|string|max:2000',
            'comment_en' => 'nullable|string|max:2000',
            'verified' => 'nullable|boolean',
            'is_approved' => 'nullable|boolean',
        ]);

        $rev = Review::create([
            'vehicle_id' => $data['vehicle_id'],
            'author' => $data['author'],
            'author_en' => ($data['author_en'] ?? null) ?: $data['author'],
            'city' => $data['city'],
            'city_en' => ($data['city_en'] ?? null) ?: $data['city'],
            'rating' => $data['rating'],
            'comment' => $data['comment'],
            'comment_en' => ($data['comment_en'] ?? null) ?: $data['comment'],
            'date_label' => 'الآن',
            'date_label_en' => 'Just now',
            'verified' => (bool) ($data['verified'] ?? true),
            'is_approved' => (bool) ($data['is_approved'] ?? true),
        ]);

        return response()->json([
            'item' => $this->transformReview($rev->load('vehicle:id,slug,name')),
        ], 201);
    }

    public function update(Request $request, Review $review): JsonResponse
    {
        $data = $request->validate([
            'author' => 'nullable|string|max:140',
            'author_en' => 'nullable|string|max:140',
            'city' => 'nullable|string|max:100',
            'city_en' => 'nullable|string|max:100',
            'rating' => 'nullable|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
            'comment_en' => 'nullable|string|max:2000',
            'verified' => 'nullable|boolean',
            'is_approved' => 'nullable|boolean',
        ]);

        $review->update($data);

        return response()->json([
            'item' => $this->transformReview($review->fresh()->load('vehicle:id,slug,name')),
        ]);
    }

    public function destroy(Review $review): JsonResponse
    {
        $review->delete();

        return response()->json(['message' => 'تم حذف التقييم بنجاح.']);
    }

    private function transformReview(Review $r): array
    {
        return [
            'id' => $r->id,
            'vehicleId' => $r->vehicle_id,
            'vehicleSlug' => $r->vehicle?->slug ?? '',
            'vehicleName' => $r->vehicle?->name ?? '',
            'author' => $r->author,
            'authorEn' => $r->author_en,
            'city' => $r->city,
            'cityEn' => $r->city_en,
            'rating' => (int) $r->rating,
            'comment' => $r->comment,
            'commentEn' => $r->comment_en,
            'dateLabel' => $r->date_label,
            'dateLabelEn' => $r->date_label_en,
            'verified' => (bool) $r->verified,
            'isApproved' => (bool) $r->is_approved,
            'createdAt' => optional($r->created_at)->toIso8601String(),
        ];
    }
}
