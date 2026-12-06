<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use App\Support\LuaDataTransformer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminInquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $query = Inquiry::latest('id');
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        $items = $query->get()
            ->map(fn ($i) => LuaDataTransformer::transformInquiry($i))
            ->values()
            ->all();

        return response()->json(['items' => $items]);
    }

    public function update(Request $request, Inquiry $inquiry): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|string|in:new,read,replied,archived',
        ]);

        $inquiry->update($data);

        return response()->json([
            'item' => LuaDataTransformer::transformInquiry($inquiry->fresh()),
        ]);
    }

    public function destroy(Inquiry $inquiry): JsonResponse
    {
        $inquiry->delete();

        return response()->json(['message' => 'تم حذف الرسالة بنجاح.']);
    }
}
