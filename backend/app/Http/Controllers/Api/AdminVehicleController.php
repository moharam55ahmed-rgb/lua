<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminVehicleController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Vehicle::with(['reviews'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function ($v) {
                $tr = LuaDataTransformer::transformVehicle($v, true);
                return [
                    'id' => $v->id,
                    'vehicle' => $tr['vehicle'],
                    'en' => $tr['en'],
                    'rawSpecs' => $tr['rawSpecs'],
                    'rawGallery' => $tr['rawGallery'],
                    'reviewsCount' => $v->reviews->count(),
                ];
            })
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $payload = $this->validateVehicle($request);
        $payload['slug'] = $this->uniqueSlug($payload['slug'] ?: $payload['name']);
        $payload['sort_order'] = $payload['sort_order'] ?? ((int) Vehicle::max('sort_order') + 1);

        $vehicle = Vehicle::create($payload);
        $tr = LuaDataTransformer::transformVehicle($vehicle->load('reviews'), true);

        return response()->json([
            'item' => [
                'id' => $vehicle->id,
                'vehicle' => $tr['vehicle'],
                'en' => $tr['en'],
                'rawSpecs' => $tr['rawSpecs'],
                'rawGallery' => $tr['rawGallery'],
                'reviewsCount' => 0,
            ],
        ], 201);
    }

    public function update(Request $request, Vehicle $vehicle): JsonResponse
    {
        $payload = $this->validateVehicle($request, $vehicle->id);
        if (! empty($payload['slug']) && $payload['slug'] !== $vehicle->slug) {
            $payload['slug'] = $this->uniqueSlug($payload['slug'], $vehicle->id);
        } else {
            unset($payload['slug']);
        }
        if ($payload['sort_order'] === null) {
            unset($payload['sort_order']);
        }

        $vehicle->update($payload);
        $vehicle->refresh()->load('reviews');
        $tr = LuaDataTransformer::transformVehicle($vehicle, true);

        return response()->json([
            'item' => [
                'id' => $vehicle->id,
                'vehicle' => $tr['vehicle'],
                'en' => $tr['en'],
                'rawSpecs' => $tr['rawSpecs'],
                'rawGallery' => $tr['rawGallery'],
                'reviewsCount' => $vehicle->reviews->count(),
            ],
        ]);
    }

    public function destroy(Vehicle $vehicle): JsonResponse
    {
        $vehicle->delete();

        return response()->json(['message' => 'تم حذف السيارة بنجاح.']);
    }

    private function validateVehicle(Request $request, ?int $ignoreId = null): array
    {
        $data = $request->validate([
            'slug' => 'nullable|string|max:140',
            'name' => 'required|string|max:160',
            'make' => 'required|string|max:100',
            'model' => 'required|string|max:120',
            'category' => 'required|string|in:first,business,suv,comfort,minivan',
            'body' => 'nullable|string|max:120',
            'body_en' => 'nullable|string|max:120',
            'image' => 'required|string|max:500',
            'alt' => 'nullable|string|max:255',
            'tagline' => 'nullable|string|max:300',
            'tagline_en' => 'nullable|string|max:300',
            'description' => 'nullable|array',
            'description_en' => 'nullable|array',
            'price_per_day' => 'required|integer|min:1',
            'price_per_week' => 'nullable|integer|min:0',
            'price_per_month' => 'nullable|integer|min:0',
            'deposit' => 'nullable|integer|min:0',
            'daily_km' => 'nullable|integer|min:0',
            'min_age' => 'nullable|integer|min:0|max:60',
            'availability' => 'nullable|string|in:available,limited,on-request',
            'chauffeur_available' => 'nullable|boolean',
            'specs' => 'nullable|array',
            'features' => 'nullable|array',
            'features_en' => 'nullable|array',
            'gallery' => 'nullable|array',
            'colors' => 'nullable|array',
            'showcase360' => 'nullable|array',
            'seo' => 'nullable|array',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $showcase = $data['showcase360'] ?? [];
        if (isset($showcase['sketchfabUid'])) {
            $uid = $this->extractSketchfabUid((string) $showcase['sketchfabUid']);
            if ($uid) {
                $showcase['sketchfabUid'] = $uid;
            } else {
                unset($showcase['sketchfabUid']);
            }
        }
        $videoUrl = trim((string) ($showcase['videoUrl'] ?? ''));
        if ($videoUrl !== '') {
            $showcase['videoUrl'] = $videoUrl;
        } else {
            unset($showcase['videoUrl']);
        }
        $displayMode = (string) ($showcase['displayMode'] ?? 'photos');
        $showcase['displayMode'] = in_array($displayMode, ['photos', 'video', '3d'], true)
            ? $displayMode
            : 'photos';
        $showcase['front34'] = $data['image'];

        $gallery = $data['gallery'] ?? [];
        if (empty($gallery)) {
            $gallery = [
                [
                    'src' => $data['image'],
                    'alt' => $data['alt'] ?? $data['name'],
                    'caption' => 'الشكل الخارجي',
                    'captionEn' => 'Exterior View',
                    'kind' => 'studio',
                ],
            ];
        }

        $colors = [];
        foreach (($data['colors'] ?? []) as $idx => $c) {
            if (! is_array($c)) {
                continue;
            }
            $cName = trim((string) ($c['name'] ?? ''));
            $cNameEn = trim((string) ($c['nameEn'] ?? ''));
            $cImage = trim((string) ($c['image'] ?? ''));
            if ($cName === '' && $cNameEn === '' && $cImage === '') {
                continue;
            }
            $hex = trim((string) ($c['hex'] ?? '#111827'));
            if (! preg_match('/^#[0-9a-fA-F]{3,8}$/', $hex)) {
                $hex = '#111827';
            }
            $colors[] = [
                'id' => trim((string) ($c['id'] ?? '')) ?: 'color-' . ($idx + 1),
                'name' => $cName ?: ($cNameEn ?: 'لون ' . ($idx + 1)),
                'nameEn' => $cNameEn ?: ($cName ?: 'Color ' . ($idx + 1)),
                'hex' => $hex,
                'image' => $cImage ?: $data['image'],
            ];
        }

        $priceDay = (int) $data['price_per_day'];

        return [
            'slug' => $data['slug'] ?? '',
            'name' => $data['name'],
            'make' => $data['make'],
            'model' => $data['model'],
            'category' => $data['category'],
            'body' => $data['body'] ?? '',
            'body_en' => ($data['body_en'] ?? null) ?: ($data['body'] ?? ''),
            'image' => $data['image'],
            'alt' => ($data['alt'] ?? null) ?: $data['name'],
            'tagline' => $data['tagline'] ?? '',
            'tagline_en' => ($data['tagline_en'] ?? null) ?: ($data['tagline'] ?? ''),
            'description' => array_values(array_filter($data['description'] ?? [], fn ($x) => trim((string) $x) !== '')),
            'description_en' => array_values(array_filter($data['description_en'] ?? [], fn ($x) => trim((string) $x) !== '')),
            'price_per_day' => $priceDay,
            'price_per_week' => (int) ($data['price_per_week'] ?? 0),
            'price_per_month' => (int) ($data['price_per_month'] ?? 0),
            'deposit' => (int) ($data['deposit'] ?? 0),
            'daily_km' => (int) ($data['daily_km'] ?? 0),
            'min_age' => (int) ($data['min_age'] ?? 0),
            'availability' => $data['availability'] ?? 'available',
            'chauffeur_available' => (bool) ($data['chauffeur_available'] ?? true),
            'specs' => $data['specs'] ?? [],
            'features' => $data['features'] ?? [],
            'features_en' => $data['features_en'] ?? ($data['features'] ?? []),
            'gallery' => $gallery,
            'colors' => $colors,
            'showcase360' => $showcase,
            'seo' => $data['seo'] ?? null,
            'sort_order' => $data['sort_order'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ];
    }

    private function extractSketchfabUid(string $raw): ?string
    {
        $raw = trim($raw);
        if ($raw === '') {
            return null;
        }
        if (preg_match('/([a-f0-9]{32})/i', $raw, $m)) {
            return strtolower($m[1]);
        }
        return null;
    }

    private function uniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'car-' . Str::random(5);
        $slug = $base;
        $i = 2;

        while (
            Vehicle::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
