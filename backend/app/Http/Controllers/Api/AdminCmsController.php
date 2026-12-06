<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\City;
use App\Models\FaqGroup;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminCmsController extends Controller
{
    // --- Site Settings ---
    public function getSettings(): JsonResponse
    {
        $all = SiteSetting::all()->pluck('value', 'key');
        return response()->json(['settings' => $all]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'settings' => 'required|array',
        ]);

        foreach ($data['settings'] as $key => $value) {
            SiteSetting::updateOrCreate(
                ['key' => (string) $key],
                [
                    'group' => (string) $key,
                    'value' => is_array($value) ? $value : ['value' => $value],
                ]
            );
        }

        return response()->json([
            'message' => 'تم حفظ إعدادات الموقع بنجاح.',
            'settings' => SiteSetting::all()->pluck('value', 'key'),
        ]);
    }

    // --- Services ---
    public function servicesIndex(): JsonResponse
    {
        $items = Service::orderBy('sort_order')->orderBy('id')->get()
            ->map(fn ($s) => LuaDataTransformer::transformService($s))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function serviceStore(Request $request): JsonResponse
    {
        $data = $this->validateService($request);
        $data['slug'] = $this->uniqueSlug(Service::class, $data['slug'] ?: $data['title']);
        $data['sort_order'] = $data['sort_order'] ?? ((int) Service::max('sort_order') + 1);
        $srv = Service::create($data);

        return response()->json(['item' => LuaDataTransformer::transformService($srv)], 201);
    }

    public function serviceUpdate(Request $request, Service $service): JsonResponse
    {
        $data = $this->validateService($request);
        unset($data['slug']);
        if ($data['sort_order'] === null) {
            unset($data['sort_order']);
        }
        $service->update($data);

        return response()->json(['item' => LuaDataTransformer::transformService($service->fresh())]);
    }

    public function serviceDestroy(Service $service): JsonResponse
    {
        $service->delete();
        return response()->json(['message' => 'تم حذف الخدمة.']);
    }

    private function validateService(Request $request): array
    {
        $data = $request->validate([
            'slug' => 'nullable|string|max:120',
            'title' => 'required|string|max:160',
            'title_en' => 'nullable|string|max:160',
            'summary' => 'required|string|max:300',
            'summary_en' => 'nullable|string|max:300',
            'details' => 'nullable|array',
            'details_en' => 'nullable|array',
            'includes' => 'nullable|array',
            'includes_en' => 'nullable|array',
            'steps' => 'nullable|array',
            'steps_en' => 'nullable|array',
            'image' => 'required|string|max:500',
            'alt' => 'nullable|string|max:255',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        return [
            'slug' => $data['slug'] ?? '',
            'title' => $data['title'],
            'title_en' => ($data['title_en'] ?? null) ?: $data['title'],
            'summary' => $data['summary'],
            'summary_en' => ($data['summary_en'] ?? null) ?: $data['summary'],
            'details' => $data['details'] ?? [$data['summary']],
            'details_en' => $data['details_en'] ?? [($data['summary_en'] ?? null) ?: $data['summary']],
            'includes' => $data['includes'] ?? [],
            'includes_en' => $data['includes_en'] ?? ($data['includes'] ?? []),
            'steps' => $data['steps'] ?? [],
            'steps_en' => $data['steps_en'] ?? ($data['steps'] ?? []),
            'image' => $data['image'],
            'alt' => $data['alt'] ?? $data['title'],
            'sort_order' => $data['sort_order'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ];
    }

    // --- Cities ---
    public function citiesIndex(): JsonResponse
    {
        $items = City::orderBy('sort_order')->orderBy('id')->get()
            ->map(fn ($c) => LuaDataTransformer::transformCity($c))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function cityStore(Request $request): JsonResponse
    {
        $data = $this->validateCity($request);
        $data['slug'] = $this->uniqueSlug(City::class, $data['slug'] ?: $data['name_en']);
        $data['sort_order'] = $data['sort_order'] ?? ((int) City::max('sort_order') + 1);
        $city = City::create($data);

        return response()->json(['item' => LuaDataTransformer::transformCity($city)], 201);
    }

    public function cityUpdate(Request $request, City $city): JsonResponse
    {
        $data = $this->validateCity($request);
        unset($data['slug']);
        if ($data['sort_order'] === null) {
            unset($data['sort_order']);
        }
        $city->update($data);

        return response()->json(['item' => LuaDataTransformer::transformCity($city->fresh())]);
    }

    public function cityDestroy(City $city): JsonResponse
    {
        $city->delete();
        return response()->json(['message' => 'تم حذف المدينة.']);
    }

    private function validateCity(Request $request): array
    {
        $data = $request->validate([
            'slug' => 'nullable|string|max:120',
            'name' => 'required|string|max:120',
            'name_en' => 'nullable|string|max:120',
            'region' => 'required|string|max:120',
            'region_en' => 'nullable|string|max:120',
            'locations' => 'nullable|array',
            'locations_en' => 'nullable|array',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        return [
            'slug' => $data['slug'] ?? '',
            'name' => $data['name'],
            'name_en' => ($data['name_en'] ?? null) ?: $data['name'],
            'region' => $data['region'],
            'region_en' => ($data['region_en'] ?? null) ?: $data['region'],
            'locations' => $data['locations'] ?? [],
            'locations_en' => $data['locations_en'] ?? ($data['locations'] ?? []),
            'sort_order' => $data['sort_order'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ];
    }

    // --- Brands ---
    public function brandsIndex(): JsonResponse
    {
        $items = Brand::orderBy('sort_order')->orderBy('id')->get()
            ->map(fn ($b) => LuaDataTransformer::transformBrand($b))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function brandStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'logo' => 'required|string|max:500',
            'height' => 'nullable|integer|min:12|max:120',
            'width' => 'nullable|integer|min:16|max:3000',
            'intrinsic_height' => 'nullable|integer|min:16|max:3000',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $brand = Brand::create([
            'name' => $data['name'],
            'logo' => $data['logo'],
            'height' => $data['height'] ?? 28,
            'width' => $data['width'] ?? 120,
            'intrinsic_height' => $data['intrinsic_height'] ?? 64,
            'sort_order' => $data['sort_order'] ?? ((int) Brand::max('sort_order') + 1),
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return response()->json(['item' => LuaDataTransformer::transformBrand($brand)], 201);
    }

    public function brandUpdate(Request $request, Brand $brand): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'logo' => 'required|string|max:500',
            'height' => 'nullable|integer|min:12|max:120',
            'width' => 'nullable|integer|min:16|max:3000',
            'intrinsic_height' => 'nullable|integer|min:16|max:3000',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $brand->update($data);

        return response()->json(['item' => LuaDataTransformer::transformBrand($brand->fresh())]);
    }

    public function brandDestroy(Brand $brand): JsonResponse
    {
        $brand->delete();
        return response()->json(['message' => 'تم حذف العلامة التجارية.']);
    }

    // --- FAQs ---
    public function faqsIndex(): JsonResponse
    {
        $items = FaqGroup::orderBy('sort_order')->orderBy('id')->get()
            ->map(fn ($g) => LuaDataTransformer::transformFaqGroup($g))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function faqStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'slug' => 'nullable|string|max:120',
            'title' => 'required|string|max:180',
            'title_en' => 'nullable|string|max:180',
            'items' => 'nullable|array',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $fg = FaqGroup::create([
            'slug' => $this->uniqueSlug(FaqGroup::class, $data['slug'] ?? $data['title']),
            'title' => $data['title'],
            'title_en' => ($data['title_en'] ?? null) ?: $data['title'],
            'items' => $data['items'] ?? [],
            'sort_order' => $data['sort_order'] ?? ((int) FaqGroup::max('sort_order') + 1),
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return response()->json(['item' => LuaDataTransformer::transformFaqGroup($fg)], 201);
    }

    public function faqUpdate(Request $request, FaqGroup $faq): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:180',
            'title_en' => 'nullable|string|max:180',
            'items' => 'nullable|array',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $faq->update([
            'title' => $data['title'],
            'title_en' => ($data['title_en'] ?? null) ?: $data['title'],
            'items' => $data['items'] ?? [],
            'sort_order' => $data['sort_order'] ?? $faq->sort_order,
            'is_active' => (bool) ($data['is_active'] ?? $faq->is_active),
        ]);

        return response()->json(['item' => LuaDataTransformer::transformFaqGroup($faq->fresh())]);
    }

    public function faqDestroy(FaqGroup $faq): JsonResponse
    {
        $faq->delete();
        return response()->json(['message' => 'تم حذف مجموعة الأسئلة.']);
    }

    private function uniqueSlug(string $modelClass, string $source): string
    {
        $base = Str::slug($source) ?: 'item-' . Str::random(5);
        $slug = $base;
        $i = 2;
        while ($modelClass::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }
        return $slug;
    }
}
