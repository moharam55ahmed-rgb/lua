<?php

namespace App\Support;

use App\Models\Booking;
use App\Models\Brand;
use App\Models\City;
use App\Models\Coupon;
use App\Models\FaqGroup;
use App\Models\Inquiry;
use App\Models\Review;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Vehicle;

class LuaDataTransformer
{
    public static function transformVehicle(Vehicle $v, bool $withReviews = false): array
    {
        $specs = $v->specs ?? [];

        $galleryAr = [];
        $captionsEn = [];
        foreach (($v->gallery ?? []) as $img) {
            $galleryAr[] = [
                'src' => $img['src'] ?? $v->image,
                'alt' => $img['alt'] ?? $v->name,
                'caption' => $img['caption'] ?? '',
                'kind' => $img['kind'] ?? 'studio',
            ];
            $captionsEn[] = $img['captionEn'] ?? ($img['caption'] ?? '');
        }

        $colors = [];
        foreach (($v->colors ?? []) as $idx => $c) {
            if (! is_array($c)) {
                continue;
            }
            $cName = trim((string) ($c['name'] ?? ''));
            $cImage = trim((string) ($c['image'] ?? ''));
            if ($cName === '' && $cImage === '') {
                continue;
            }
            $hex = trim((string) ($c['hex'] ?? '#111827'));
            if (! preg_match('/^#[0-9a-fA-F]{3,8}$/', $hex)) {
                $hex = '#111827';
            }
            $colors[] = [
                'id' => trim((string) ($c['id'] ?? '')) ?: 'color-' . ($idx + 1),
                'name' => $cName ?: ($c['nameEn'] ?? 'لون ' . ($idx + 1)),
                'nameEn' => trim((string) ($c['nameEn'] ?? '')) ?: ($cName ?: 'Color ' . ($idx + 1)),
                'hex' => $hex,
                'image' => $cImage ?: $v->image,
            ];
        }

        $vehiclePayload = [
            'id' => $v->id,
            'slug' => $v->slug,
            'name' => $v->name,
            'make' => $v->make,
            'model' => $v->model,
            'category' => $v->category,
            'body' => $v->body,
            'image' => $v->image,
            'alt' => $v->alt ?: $v->name,
            'tagline' => $v->tagline,
            'description' => $v->description ?? [],
            'pricePerDay' => (int) $v->price_per_day,
            'pricePerWeek' => (int) $v->price_per_week,
            'pricePerMonth' => (int) $v->price_per_month,
            'deposit' => (int) $v->deposit,
            'dailyKm' => (int) $v->daily_km,
            'minAge' => (int) $v->min_age,
            'availability' => $v->availability,
            'chauffeurAvailable' => (bool) $v->chauffeur_available,
            'sortOrder' => (int) $v->sort_order,
            'isActive' => (bool) $v->is_active,
            'specs' => [
                'year' => (int) ($specs['year'] ?? 0),
                'seats' => (int) ($specs['seats'] ?? 0),
                'doors' => (int) ($specs['doors'] ?? 0),
                'luggage' => (int) ($specs['luggage'] ?? 0),
                'transmission' => $specs['transmission'] ?? '',
                'fuel' => $specs['fuel'] ?? '',
                'engine' => $specs['engine'] ?? '',
                'power' => $specs['power'] ?? '',
                'drive' => $specs['drive'] ?? '',
            ],
            'features' => $v->features ?? [],
            'gallery' => $galleryAr,
            'colors' => $colors,
            'showcase360' => $v->showcase360 ?: null,
            'seo' => $v->seo ?: null,
        ];

        $enPayload = [
            'body' => $v->body_en ?: $v->body,
            'tagline' => $v->tagline_en ?: $v->tagline,
            'description' => !empty($v->description_en) ? $v->description_en : ($v->description ?? []),
            'transmission' => $specs['transmissionEn'] ?? ($specs['transmission'] ?? ''),
            'fuel' => $specs['fuelEn'] ?? ($specs['fuel'] ?? ''),
            'engine' => $specs['engineEn'] ?? ($specs['engine'] ?? ''),
            'power' => $specs['powerEn'] ?? ($specs['power'] ?? ''),
            'drive' => $specs['driveEn'] ?? ($specs['drive'] ?? ''),
            'features' => !empty($v->features_en) ? $v->features_en : ($v->features ?? []),
            'captions' => $captionsEn,
        ];

        $out = [
            'vehicle' => $vehiclePayload,
            'en' => $enPayload,
            'rawSpecs' => $specs,
            'rawGallery' => $v->gallery ?? [],
        ];

        if ($withReviews) {
            $approved = $v->reviews->where('is_approved', true)->values();
            $out['reviewBundle'] = self::buildReviewBundle($approved);
        }

        return $out;
    }

    public static function buildReviewBundle($reviews): array
    {
        $items = [];
        $sum = 0;
        foreach ($reviews as $rev) {
            $sum += (int) $rev->rating;
            $items[] = [
                'id' => (string) $rev->id,
                'author' => $rev->author,
                'authorEn' => $rev->author_en,
                'city' => $rev->city,
                'cityEn' => $rev->city_en,
                'rating' => (int) $rev->rating,
                'date' => $rev->date_label ?: ($rev->created_at ? $rev->created_at->diffForHumans() : 'حديثًا'),
                'dateEn' => $rev->date_label_en ?: ($rev->created_at ? $rev->created_at->diffForHumans() : 'Recently'),
                'comment' => $rev->comment,
                'commentEn' => $rev->comment_en,
                'verified' => (bool) $rev->verified,
                'isApproved' => (bool) $rev->is_approved,
                'vehicleId' => $rev->vehicle_id,
            ];
        }
        $count = count($items);
        $avg = $count > 0 ? round($sum / $count, 1) : 4.9;

        return [
            'rating' => $avg,
            'count' => $count,
            'reviews' => $items,
        ];
    }

    public static function transformService(Service $s): array
    {
        return [
            'ar' => [
                'id' => $s->slug,
                'dbId' => $s->id,
                'title' => $s->title,
                'summary' => $s->summary,
                'details' => $s->details ?? [],
                'includes' => $s->includes ?? [],
                'steps' => $s->steps ?? [],
                'image' => $s->image,
                'alt' => $s->alt ?: $s->title,
                'sortOrder' => (int) $s->sort_order,
                'isActive' => (bool) $s->is_active,
            ],
            'en' => [
                'title' => $s->title_en ?: $s->title,
                'summary' => $s->summary_en ?: $s->summary,
                'details' => !empty($s->details_en) ? $s->details_en : ($s->details ?? []),
                'includes' => !empty($s->includes_en) ? $s->includes_en : ($s->includes ?? []),
                'steps' => !empty($s->steps_en) ? $s->steps_en : ($s->steps ?? []),
            ],
        ];
    }

    public static function transformCity(City $c): array
    {
        return [
            'dbId' => $c->id,
            'id' => $c->slug,
            'name' => $c->name,
            'nameEn' => $c->name_en,
            'region' => $c->region,
            'regionEn' => $c->region_en,
            'locations' => $c->locations ?? [],
            'locationsEn' => $c->locations_en ?? [],
            'sortOrder' => (int) $c->sort_order,
            'isActive' => (bool) $c->is_active,
        ];
    }

    public static function transformBrand(Brand $b): array
    {
        return [
            'id' => $b->id,
            'name' => $b->name,
            'logo' => $b->logo,
            'height' => (int) $b->height,
            'width' => (int) $b->width,
            'intrinsicHeight' => (int) $b->intrinsic_height,
            'sortOrder' => (int) $b->sort_order,
            'isActive' => (bool) $b->is_active,
        ];
    }

    public static function transformFaqGroup(FaqGroup $g): array
    {
        $arItems = [];
        $enItems = [];
        foreach (($g->items ?? []) as $item) {
            $arItems[] = [
                'q' => $item['q'] ?? '',
                'a' => $item['a'] ?? '',
            ];
            $enItems[] = [
                'q' => $item['qEn'] ?? ($item['q'] ?? ''),
                'a' => $item['aEn'] ?? ($item['a'] ?? ''),
            ];
        }

        return [
            'ar' => [
                'dbId' => $g->id,
                'id' => $g->slug,
                'title' => $g->title,
                'items' => $arItems,
                'sortOrder' => (int) $g->sort_order,
                'isActive' => (bool) $g->is_active,
            ],
            'en' => [
                'id' => $g->slug,
                'title' => $g->title_en ?: $g->title,
                'items' => $enItems,
            ],
            'rawItems' => $g->items ?? [],
        ];
    }

    public static function transformBooking(Booking $b): array
    {
        return [
            'id' => $b->id,
            'reference' => $b->reference,
            'vehicleId' => $b->vehicle_id,
            'userId' => $b->user_id,
            'vehicleSlug' => $b->vehicle_slug,
            'vehicleName' => $b->vehicle_name,
            'city' => $b->city,
            'pickupLocation' => $b->pickup_location,
            'assignedBranch' => $b->assigned_branch ?: ($b->pickup_location ? "{$b->city} — {$b->pickup_location}" : $b->city),
            'pickupDate' => $b->pickup_date,
            'dropoffDate' => $b->dropoff_date,
            'days' => (int) $b->days,
            'withChauffeur' => (bool) $b->with_chauffeur,
            'addons' => $b->addons ?? [],
            'paymentMethod' => $b->payment_method,
            'paymentStatus' => $b->payment_status ?: 'unpaid',
            'paymentGateway' => $b->payment_gateway,
            'paymentTransactionId' => $b->payment_transaction_id,
            'subtotal' => (int) $b->subtotal,
            'couponCode' => $b->coupon_code,
            'discountAmount' => (int) ($b->discount_amount ?? 0),
            'vatRate' => (float) ($b->vat_rate ?? 15),
            'vat' => (int) $b->vat,
            'total' => (int) $b->total,
            'deposit' => (int) $b->deposit,
            'customerName' => $b->customer_name,
            'customerPhone' => $b->customer_phone,
            'customerEmail' => $b->customer_email,
            'idType' => $b->id_type,
            'idNumber' => $b->id_number,
            'dateOfBirth' => $b->date_of_birth,
            'licenseNumber' => $b->license_number,
            'flightNumber' => $b->flight_number,
            'notes' => $b->notes,
            'status' => $b->status,
            'handoverStatus' => $b->handover_status ?: 'pending',
            'adminNotes' => $b->admin_notes,
            'abandonedAt' => optional($b->abandoned_at)->toIso8601String(),
            'confirmedAt' => optional($b->confirmed_at)->toIso8601String(),
            'paidAt' => optional($b->paid_at)->toIso8601String(),
            'returnedAt' => optional($b->returned_at)->toIso8601String(),
            'notificationLog' => $b->notification_log ?? [],
            'createdAt' => optional($b->created_at)->toIso8601String(),
        ];
    }

    public static function transformCoupon(Coupon $c): array
    {
        return [
            'id' => $c->id,
            'code' => $c->code,
            'title' => $c->title,
            'discountType' => $c->discount_type,
            'discountValue' => (int) $c->discount_value,
            'maxDiscountAmount' => $c->max_discount_amount !== null ? (int) $c->max_discount_amount : null,
            'minOrderAmount' => (int) ($c->min_order_amount ?? 0),
            'maxUses' => $c->max_uses !== null ? (int) $c->max_uses : null,
            'usedCount' => (int) ($c->used_count ?? 0),
            'customerName' => $c->customer_name,
            'customerPhone' => $c->customer_phone,
            'customerEmail' => $c->customer_email,
            'startsAt' => $c->starts_at,
            'expiresAt' => $c->expires_at,
            'isActive' => (bool) $c->is_active,
            'notes' => $c->notes,
            'createdAt' => optional($c->created_at)->toIso8601String(),
        ];
    }

    public static function transformInquiry(Inquiry $i): array
    {
        return [
            'id' => $i->id,
            'type' => $i->type,
            'name' => $i->name,
            'phone' => $i->phone,
            'email' => $i->email,
            'subject' => $i->subject,
            'message' => $i->message,
            'vehicleSlug' => $i->vehicle_slug,
            'status' => $i->status,
            'createdAt' => optional($i->created_at)->toIso8601String(),
        ];
    }

    public static function toBootstrapPayload(): array
    {
        $settings = SiteSetting::all()->keyBy('key');

        $identity = $settings->get('identity')?->value ?? [];
        $hero = $settings->get('hero')?->value ?? [];
        $about = $settings->get('about')?->value ?? [];
        $values = $settings->get('values')?->value ?? [];
        $contact = $settings->get('contact')?->value ?? [];
        $social = $settings->get('social')?->value ?? [];
        $footer = $settings->get('footer')?->value ?? [];
        $legal = $settings->get('legal')?->value ?? [];
        $aboutPage = $settings->get('about_page')?->value ?? [];
        $contactPage = $settings->get('contact_page')?->value ?? [];
        $servicesPage = $settings->get('services_page')?->value ?? [];
        $seo = $settings->get('seo')?->value ?? [];
        $bookingPricing = $settings->get('booking_pricing')?->value ?? [];
        $rawPayments = $settings->get('payments')?->value ?? [];

        $publicPayments = [];
        if (is_array($rawPayments)) {
            foreach ($rawPayments as $gw) {
                if (! is_array($gw) || empty($gw['id'])) {
                    continue;
                }
                $publicPayments[] = [
                    'id' => $gw['id'],
                    'enabled' => (bool) ($gw['enabled'] ?? true),
                    'mode' => $gw['mode'] ?? 'sandbox',
                    'publicKey' => $gw['publicKey'] ?? '',
                    'labelAr' => $gw['labelAr'] ?? '',
                    'labelEn' => $gw['labelEn'] ?? '',
                    'subAr' => $gw['subAr'] ?? '',
                    'subEn' => $gw['subEn'] ?? '',
                    'badge' => $gw['badge'] ?? $gw['id'],
                    'installments' => (bool) ($gw['installments'] ?? false),
                ];
            }
        }

        $site = array_merge($identity, [
            'contact' => $contact,
            'social' => $social,
        ]);

        $vehicles = [];
        $vehiclesEn = [];
        $reviews = [];

        $vehicleRows = Vehicle::with(['reviews' => fn ($q) => $q->latest('id')])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        foreach ($vehicleRows as $row) {
            $tr = self::transformVehicle($row, true);
            $vehicles[] = $tr['vehicle'];
            $vehiclesEn[$row->slug] = $tr['en'];
            $reviews[$row->slug] = $tr['reviewBundle'];
        }

        $services = [];
        $servicesEn = [];
        foreach (Service::where('is_active', true)->orderBy('sort_order')->orderBy('id')->get() as $srv) {
            $tr = self::transformService($srv);
            $services[] = $tr['ar'];
            $servicesEn[$srv->slug] = $tr['en'];
        }

        $cities = City::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn ($c) => self::transformCity($c))
            ->values()
            ->all();

        $brands = Brand::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn ($b) => self::transformBrand($b))
            ->values()
            ->all();

        $faq = [];
        $faqEn = [];
        foreach (FaqGroup::where('is_active', true)->orderBy('sort_order')->orderBy('id')->get() as $fg) {
            $tr = self::transformFaqGroup($fg);
            $faq[] = $tr['ar'];
            $faqEn[] = $tr['en'];
        }

        return [
            'site' => $site,
            'cms' => [
                'hero' => $hero,
                'about' => $about,
                'values' => $values,
                'footer' => $footer,
                'aboutPage' => $aboutPage,
                'contactPage' => $contactPage,
                'servicesPage' => $servicesPage,
            ],
            'payments' => $publicPayments,
            'vehicles' => $vehicles,
            'vehiclesEn' => $vehiclesEn,
            'services' => $services,
            'servicesEn' => $servicesEn,
            'cities' => $cities,
            'brands' => $brands,
            'faq' => $faq,
            'faqEn' => $faqEn,
            'reviews' => $reviews,
            'legal' => $legal,
            'seo' => $seo,
            'bookingPricing' => $bookingPricing,
        ];
    }
}
