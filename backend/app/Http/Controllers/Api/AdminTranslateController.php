<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AdminTranslateController extends Controller
{
    public function translate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'texts' => 'required|array|max:40',
            'texts.*' => 'nullable|string|max:4000',
            'from' => 'nullable|string|in:ar,en',
            'to' => 'nullable|string|in:ar,en',
        ]);

        $from = $data['from'] ?? 'ar';
        $to = $data['to'] ?? 'en';
        $results = [];

        foreach ($data['texts'] as $raw) {
            $text = trim((string) ($raw ?? ''));
            if ($text === '') {
                $results[] = '';
                continue;
            }

            if ($from === $to) {
                $results[] = $text;
                continue;
            }

            $results[] = $this->translateSingle($text, $from, $to);
        }

        return response()->json(['translations' => $results]);
    }

    private function translateSingle(string $text, string $from, string $to): string
    {
        try {
            $http = Http::timeout(10)->withHeaders([
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'Accept' => 'application/json',
            ]);
            if (app()->isLocal()) {
                $http = $http->withoutVerifying();
            }

            $res = $http->get('https://translate.googleapis.com/translate_a/single', [
                'client' => 'gtx',
                'sl' => $from,
                'tl' => $to,
                'dt' => 't',
                'q' => $text,
            ]);

            if ($res->successful()) {
                $json = $res->json();
                if (is_array($json) && isset($json[0]) && is_array($json[0])) {
                    $chunks = [];
                    foreach ($json[0] as $segment) {
                        if (is_array($segment) && isset($segment[0]) && is_string($segment[0])) {
                            $chunks[] = $segment[0];
                        }
                    }
                    $joined = trim(implode('', $chunks));
                    if ($joined !== '') {
                        return $joined;
                    }
                }
            }
        } catch (\Throwable $e) {
            // Fallback to MyMemory below
        }

        try {
            $http = Http::timeout(10);
            if (app()->isLocal()) {
                $http = $http->withoutVerifying();
            }
            $res = $http->get('https://api.mymemory.translated.net/get', [
                'q' => $text,
                'langpair' => "{$from}|{$to}",
            ]);
            if ($res->successful()) {
                $translated = trim((string) ($res->json('responseData.translatedText') ?? ''));
                if ($translated !== '') {
                    return $translated;
                }
            }
        } catch (\Throwable $e) {
            // Return original text on complete network failure
        }

        return $text;
    }
}
