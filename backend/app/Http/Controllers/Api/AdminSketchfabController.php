<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AdminSketchfabController extends Controller
{
    public function search(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        if ($q === '') {
            return response()->json(['results' => []]);
        }

        try {
            $http = Http::timeout(12)->withHeaders([
                'User-Agent' => 'Mozilla/5.0 (compatible; LuaCarRental/1.0)',
                'Accept' => 'application/json',
            ]);
            if (app()->isLocal()) {
                $http = $http->withoutVerifying();
            }
            $response = $http->get('https://api.sketchfab.com/v3/search', [
                'type' => 'models',
                'sort_by' => '-likeCount',
                'count' => 12,
                'q' => $q,
            ]);

            if ($response->status() !== 200) {
                return response()->json([
                    'results' => [],
                    'source' => 'browser_fallback',
                ]);
            }

            $rawResults = $response->json('results', []);
            $items = [];

            foreach ($rawResults as $model) {
                if (! empty($model['isProtected'])) {
                    continue;
                }
                $uid = $model['uid'] ?? null;
                if (! $uid) {
                    continue;
                }

                $images = $model['thumbnails']['images'] ?? [];
                usort($images, fn ($a, $b) => ($b['width'] ?? 0) <=> ($a['width'] ?? 0));
                $thumb = null;
                foreach ($images as $img) {
                    if (($img['width'] ?? 0) <= 900) {
                        $thumb = $img['url'] ?? null;
                        break;
                    }
                }
                if (! $thumb && ! empty($images[0]['url'])) {
                    $thumb = $images[0]['url'];
                }

                $items[] = [
                    'uid' => $uid,
                    'name' => $model['name'] ?? '3D Vehicle Model',
                    'thumbnail' => $thumb,
                    'faceCount' => (int) ($model['faceCount'] ?? 0),
                    'likeCount' => (int) ($model['likeCount'] ?? 0),
                    'embedUrl' => "https://sketchfab.com/models/{$uid}/embed?autostart=1&ui_theme=dark&ui_infos=0",
                ];

                if (count($items) >= 9) {
                    break;
                }
            }

            return response()->json(['results' => $items]);
        } catch (\Throwable $e) {
            $payload = [
                'results' => [],
                'message' => 'حدث خطأ أثناء البحث عن مجسمات 3D.',
            ];
            if (app()->isLocal()) {
                $payload['debug'] = $e->getMessage();
            }
            return response()->json($payload, 500);
        }
    }
}
