<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Brand;
use App\Models\City;
use App\Models\Coupon;
use App\Models\FaqGroup;
use App\Models\Inquiry;
use App\Models\Review;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class LuaInitialDataSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/initial-data.json');
        $raw = json_decode((string) file_get_contents($jsonPath), true, 512, JSON_THROW_ON_ERROR);

        // 1. Default Super Admin, Sample Branch Agent & Sample Customer Account
        User::updateOrCreate(
            ['email' => 'admin@luacar.sa'],
            [
                'name' => 'مدير لوا',
                'password' => Hash::make('Lua@2026!'),
                'role' => 'super_admin',
                'permissions' => User::ALL_PERMISSIONS,
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'riyadh-branch@luacar.sa'],
            [
                'name' => 'فرع الرياض — مطار الملك خالد',
                'phone' => '966920019209',
                'password' => Hash::make('Lua@2026!'),
                'role' => 'branch_agent',
                'permissions' => User::ROLE_PRESETS['branch_agent'],
                'is_active' => true,
                'branch_city' => 'الرياض',
                'branch_location' => 'مطار الملك خالد الدولي',
            ]
        );

        $sampleCustomer = User::updateOrCreate(
            ['email' => 'customer@luacar.sa'],
            [
                'name' => 'سلطان القحطاني',
                'phone' => '+966 55 123 4567',
                'id_type' => 'saudi',
                'id_number' => '1088445566',
                'date_of_birth' => '1993-05-14',
                'license_number' => 'SA-LIC-998877',
                'password' => Hash::make('Lua@2026!'),
                'role' => 'customer',
                'permissions' => [],
                'is_active' => true,
            ]
        );

        // 2. Site Settings Groups (identity, hero, about, values, contact, social, footer, legal)
        $site = $raw['SITE'];
        $coreValues = $raw['CORE_VALUES'];

        $settingsPayload = [
            'identity' => [
                'group' => 'identity',
                'value' => [
                    'name' => $site['name'],
                    'englishName' => $site['englishName'],
                    'tagline' => $site['tagline'],
                    'taglineEn' => $site['taglineEn'],
                    'description' => $site['description'],
                    'descriptionEn' => $site['descriptionEn'],
                    'url' => $site['url'],
                    'linktree' => $site['linktree'],
                    'assets' => $site['assets'],
                ],
            ],
            'hero' => [
                'group' => 'hero',
                'value' => [
                    'eyebrow' => 'لوا لتأجير السيارات',
                    'eyebrowEn' => 'LUA Car Rental',
                    'titleLine1' => 'رحلتك تستحق',
                    'titleLine2' => 'الأفضل.',
                    'titleLine1En' => 'Your journey deserves',
                    'titleLine2En' => 'the finest.',
                    'subtitle' => "تجربة تأجير تجمع الفخامة والراحة،\nأينما كانت وجهتك.",
                    'subtitleEn' => "A rental experience uniting luxury and comfort,\nwherever your destination leads.",
                    'pills' => [
                        'تقسيط تابي وتمارا بدون فوائد',
                        'استقبال مطارات 24/7',
                        'توصيل السيارة لموقعك',
                    ],
                    'pillsEn' => [
                        'Tabby & Tamara 0% Installments',
                        '24/7 Airport Reception',
                        'Doorstep Car Delivery',
                    ],
                ],
            ],
            'about' => [
                'group' => 'about',
                'value' => [
                    'eyebrow' => 'من نحن',
                    'eyebrowEn' => 'About Us',
                    'titleLine1' => 'فخامة في الاختيار.',
                    'titleLine2' => 'راحة في كل التفاصيل.',
                    'titleLine1En' => 'Luxury in every choice.',
                    'titleLine2En' => 'Comfort in every detail.',
                    'text' => 'لوا لتأجير السيارات شركة متخصصة في تقديم حلول تأجير السيارات للأفراد والشركات والجهات الحكومية في المملكة العربية السعودية، بأسطول متنوع من السيارات الفاخرة والعائلية مع التركيز على الجودة والاحترافية وسهولة تجربة العميل.',
                    'textEn' => 'LUA Car Rental specializes in luxury and family car rental solutions for individuals, corporations, and government entities across the Kingdom of Saudi Arabia—delivering a diverse modern fleet with unmatched professionalism and ease.',
                    'visionTitle' => 'رؤيتنا',
                    'visionTitleEn' => 'Our Vision',
                    'visionText' => 'أن نكون الخيار الأول لتأجير السيارات الفاخرة والعائلية وحلول التنقل الاحترافية في المملكة العربية السعودية، عبر الجمع بين جودة الخدمة وسلاسة التجربة الرقمية والميدانية.',
                    'visionTextEn' => 'To be the premier choice for luxury and family car rentals and executive mobility in Saudi Arabia, uniting service excellence with effortless digital and on-ground experiences.',
                    'missionTitle' => 'رسالتنا',
                    'missionTitleEn' => 'Our Mission',
                    'missionText' => 'تمكين عملائنا من الأفراد والشركات والجهات الحكومية من الاستمتاع برحلات مريحة وآمنة، من خلال أسطول متجدد من أبرز العلامات التجارية العالمية، وفريق متخصص يعتني بأدق التفاصيل.',
                    'missionTextEn' => 'Empowering individuals, corporations, and government entities with comfortable, dependable journeys through an ever-refreshed fleet of leading global automotive brands.',
                ],
            ],
            'values' => [
                'group' => 'values',
                'value' => $coreValues,
            ],
            'contact' => [
                'group' => 'contact',
                'value' => $site['contact'],
            ],
            'social' => [
                'group' => 'social',
                'value' => $site['social'],
            ],
            'footer' => [
                'group' => 'footer',
                'value' => [
                    'aboutText' => 'نقدّم تجربة تأجير سيارات فاخرة وعائلية بمعايير استثنائية للأفراد والشركات والجهات الحكومية في أنحاء المملكة.',
                    'aboutTextEn' => 'Luxury and family car rental solutions for individuals, businesses, and government entities across Saudi Arabia.',
                    'ctaBadge' => 'حجز فوري ومباشر',
                    'ctaBadgeEn' => 'Instant Reservation',
                    'ctaTitle' => 'رحلتك القادمة تبدأ مع لوا.',
                    'ctaTitleEn' => 'Your next journey starts with LUA.',
                    'ctaSubtitle' => 'سيارات فاخرة تصلك أينما كنت مع خيارات تقسيط تابي وتمارا.',
                    'ctaSubtitleEn' => 'Luxury vehicles delivered to your doorstep with Tabby & Tamara installments.',
                ],
            ],
            'legal' => [
                'group' => 'legal',
                'value' => [
                    'termsUpdated' => $raw['TERMS_UPDATED'],
                    'termsUpdatedEn' => 'November 2026',
                    'terms' => $raw['TERMS_SECTIONS'],
                    'termsEn' => $raw['TERMS_SECTIONS_EN'],
                    'privacyUpdated' => $raw['PRIVACY_UPDATED'],
                    'privacyUpdatedEn' => 'November 2026',
                    'privacy' => $raw['PRIVACY_SECTIONS'],
                    'privacyEn' => $raw['PRIVACY_SECTIONS_EN'],
                ],
            ],
            'about_page' => [
                'group' => 'about_page',
                'value' => [
                    'heroEyebrow' => 'من نحن',
                    'heroEyebrowEn' => 'About Us',
                    'heroTitle' => 'قصة لوا في عالم التنقّل الفاخر.',
                    'heroTitleEn' => 'The LUA Story in Luxury Mobility.',
                    'heroDescription' => 'شركة سعودية متخصصة ترتقي بمعايير تأجير السيارات للأفراد والشركات والجهات الحكومية — بدقة المواعيد وحداثة الأسطول وشفافية التجربة.',
                    'heroDescriptionEn' => 'A Saudi mobility brand elevating car rental standards for individuals, corporations, and government entities through punctuality, modern luxury vehicles, and transparency.',
                    'heroImage' => '/images/site/corporate.webp',
                    'highlights' => [
                        [
                            'target' => 6,
                            'suffix' => ' مدن',
                            'suffixEn' => ' Cities',
                            'label' => 'تغطية في أبرز مدن ومطارات المملكة',
                            'labelEn' => 'Coverage across major Saudi cities & airports',
                        ],
                        [
                            'target' => 24,
                            'suffix' => '/7',
                            'suffixEn' => '/7',
                            'label' => 'دعم متواصل لخدمة المطار والطوارئ',
                            'labelEn' => 'Round-the-clock airport & roadside support',
                        ],
                        [
                            'target' => 100,
                            'suffix' => '%',
                            'suffixEn' => '%',
                            'label' => 'أسطول حديث ومفحوص قبل كل تسليم',
                            'labelEn' => 'Modern fleet inspected before every handover',
                        ],
                        [
                            'target' => 3,
                            'suffix' => ' قطاعات',
                            'suffixEn' => ' Sectors',
                            'label' => 'الأفراد، الشركات، والجهات الحكومية',
                            'labelEn' => 'Individuals, Corporate, and Government',
                        ],
                    ],
                    'pillars' => [
                        [
                            'id' => 'inspection',
                            'title' => 'فحص وتعقيم شامل',
                            'titleEn' => 'Full Inspection & Sanitization',
                            'text' => 'تخضع كل مركبة لفحص فني دقيق وتعقيم كامل قبل كل عملية تسليم لضمان أعلى مستويات السلامة والراحة.',
                            'textEn' => 'Every vehicle undergoes a strict technical inspection and thorough sanitization prior to every handover.',
                        ],
                        [
                            'id' => 'punctual',
                            'title' => 'الالتزام بالمواعيد',
                            'titleEn' => 'Punctual Delivery',
                            'text' => 'سواء في خدمة المطار أو توصيل السيارة إلى موقعك، نلتزم بالوصول في الموعد المحدد دون تأخير.',
                            'textEn' => 'Whether for airport arrivals or doorstep deliveries, we arrive right on schedule.',
                        ],
                        [
                            'id' => 'corporate',
                            'title' => 'خبرة في قطاع الأعمال',
                            'titleEn' => 'Corporate & Government Expertise',
                            'text' => 'نوفر حلولًا مخصصة للوفود والمؤتمرات والشركات والجهات الحكومية مع إدارة مرنة للعقود والفواتير.',
                            'textEn' => 'Tailored fleet solutions for delegations, summits, corporations, and government entities.',
                        ],
                    ],
                    'citiesEyebrow' => 'مدن الخدمة',
                    'citiesEyebrowEn' => 'Service Cities',
                    'citiesTitle' => 'نتواجد في أبرز مدن المملكة.',
                    'citiesTitleEn' => "Present across Saudi Arabia's key cities.",
                ],
            ],
            'contact_page' => [
                'group' => 'contact_page',
                'value' => [
                    'heroEyebrow' => 'تواصل معنا',
                    'heroEyebrowEn' => 'Contact Us',
                    'heroTitle' => 'فريقنا جاهز لخدمتك في كل وقت.',
                    'heroTitleEn' => 'Our team is ready to assist you.',
                    'heroDescription' => 'سواء كان لديك استفسار عن توفر سيارة، خدمة المطار، أو عقود الشركات والجهات الحكومية — يسعدنا تواصلك معنا.',
                    'heroDescriptionEn' => "Whether you have a question about availability, airport transfers, or corporate contracts—we're here to help.",
                    'heroImage' => '/images/site/map-dark.webp',
                    'channelsEyebrow' => 'قنوات التواصل',
                    'channelsEyebrowEn' => 'Direct Channels',
                    'channelsTitle' => 'تواصل مباشر وسريع',
                    'channelsTitleEn' => 'Fast & Direct Support',
                    'formTitle' => 'أرسل رسالتك',
                    'formTitleEn' => 'Send Your Message',
                    'formSubtitle' => 'املأ النموذج التالي وسيتواصل معك المختص في أسرع وقت.',
                    'formSubtitleEn' => 'Fill out the form below and our specialist will contact you promptly.',
                ],
            ],
            'services_page' => [
                'group' => 'services_page',
                'value' => [
                    'heroEyebrow' => 'خدماتنا',
                    'heroEyebrowEn' => 'Our Services',
                    'heroTitle' => 'خدمات صُممت لراحتك.',
                    'heroTitleEn' => 'Services designed for your comfort.',
                    'heroDescription' => 'من الاستقبال الفوري في المطار إلى السائق المحترف وتوصيل السيارة لباب موقعك — كل تفصيلة في لوا مصممة لتجعل تنقلاتك أسهل وأرقى.',
                    'heroDescriptionEn' => 'From VIP airport reception to professional chauffeurs and doorstep delivery—every detail at LUA is crafted for effortless mobility.',
                    'heroImage' => '/images/site/service-airport.webp',
                    'citiesEyebrow' => 'مدن الخدمة',
                    'citiesEyebrowEn' => 'Service Cities',
                    'citiesTitle' => 'أقرب إليك، أينما كانت وجهتك.',
                    'citiesTitleEn' => 'Closer to you, wherever you go.',
                    'citiesText' => 'نقدّم خدمات لوا لتأجير السيارات في عدد من أبرز مدن ومطارات المملكة، لنكون دائمًا بالقرب منك.',
                    'citiesTextEn' => 'We provide LUA Car Rental services across major Saudi cities and airports so we are always within reach.',
                    'citiesHint' => 'اختر مدينتك للانتقال مباشرة إلى صفحة الحجز.',
                    'citiesHintEn' => 'Select a city to start booking right away.',
                ],
            ],
            'payments' => [
                'group' => 'payments',
                'value' => [
                    [
                        'id' => 'tabby',
                        'enabled' => true,
                        'mode' => 'sandbox',
                        'merchantCode' => '',
                        'publicKey' => '',
                        'secretKey' => '',
                        'labelAr' => 'تقسيط عبر تابي (Tabby)',
                        'labelEn' => 'Installments via Tabby',
                        'subAr' => '4 دفعات شهرية بدون فوائد',
                        'subEn' => '4 interest-free monthly payments',
                        'badge' => 'tabby',
                        'installments' => true,
                    ],
                    [
                        'id' => 'tamara',
                        'enabled' => true,
                        'mode' => 'sandbox',
                        'merchantCode' => '',
                        'publicKey' => '',
                        'secretKey' => '',
                        'labelAr' => 'تقسيط عبر تمارا (Tamara)',
                        'labelEn' => 'Installments via Tamara',
                        'subAr' => 'قسّم المبلغ على 4 دفعات ميسّرة',
                        'subEn' => 'Split into 4 easy payments',
                        'badge' => 'tamara',
                        'installments' => true,
                    ],
                    [
                        'id' => 'tap',
                        'enabled' => true,
                        'mode' => 'sandbox',
                        'merchantCode' => '',
                        'publicKey' => '',
                        'secretKey' => '',
                        'labelAr' => 'الدفع الإلكتروني عبر تاب (Tap)',
                        'labelEn' => 'Online Payment via Tap',
                        'subAr' => 'مدى • فيزا • ماستركارد • Apple Pay',
                        'subEn' => 'Mada • Visa • Mastercard • Apple Pay',
                        'badge' => 'Tap',
                        'installments' => false,
                    ],
                    [
                        'id' => 'moyasar',
                        'enabled' => true,
                        'mode' => 'sandbox',
                        'merchantCode' => '',
                        'publicKey' => '',
                        'secretKey' => '',
                        'labelAr' => 'الدفع الإلكتروني عبر ميسر (Moyasar)',
                        'labelEn' => 'Online Payment via Moyasar',
                        'subAr' => 'مدى • فيزا • ماستركارد • Apple Pay',
                        'subEn' => 'Mada • Visa • Mastercard • Apple Pay',
                        'badge' => 'Moyasar',
                        'installments' => false,
                    ],
                ],
            ],
            'seo' => [
                'group' => 'seo',
                'value' => [
                    'global' => [
                        'siteUrl' => 'https://luacar.sa',
                        'titleTemplate' => '%s | لوا لتأجير السيارات',
                        'defaultTitle' => 'لوا لتأجير السيارات — رحلتك تستحق الأفضل',
                        'defaultTitleEn' => 'LUA Car Rental — Your Journey Deserves the Finest',
                        'defaultDescription' => 'لوا لتأجير السيارات — حلول تأجير السيارات الفاخرة والعائلية للأفراد والشركات والجهات الحكومية في المملكة العربية السعودية.',
                        'defaultDescriptionEn' => 'LUA Car Rental — Luxury and family car rental solutions for individuals, businesses, and government entities across Saudi Arabia.',
                        'defaultKeywords' => [
                            'تأجير سيارات فاخرة السعودية',
                            'تأجير سيارات الرياض',
                            'تأجير سيارات جدة',
                            'سيارة مع سائق',
                            'لوا لتأجير السيارات',
                            'LUA Car Rental',
                            'Luxury car rental Saudi Arabia',
                        ],
                        'ogImage' => '/images/site/hero.webp',
                        'twitterHandle' => '@luacar2030',
                        'allowIndexing' => true,
                        'googleVerification' => '',
                        'bingVerification' => '',
                        'ga4Id' => '',
                        'gtmId' => '',
                        'metaPixelId' => '',
                        'snapPixelId' => '',
                        'tiktokPixelId' => '',
                        'priceRange' => 'SAR 380 - SAR 1,800',
                        'openingHours' => 'Mo-Su 08:00-23:00',
                    ],
                    'pages' => [
                        'home' => [
                            'titleAr' => 'لوا لتأجير السيارات — رحلتك تستحق الأفضل',
                            'titleEn' => 'LUA Car Rental — Luxury & Family Car Rental in Saudi Arabia',
                            'descriptionAr' => 'لوا لتأجير السيارات — حلول تأجير السيارات الفاخرة والعائلية للأفراد والشركات والجهات الحكومية في الرياض وجدة والدمام والعلا مع تقسيط تابي وتمارا.',
                            'descriptionEn' => 'Luxury and family car rental in Riyadh, Jeddah, Dammam & AlUla with chauffeur service, airport transfers, and Tabby & Tamara installments.',
                            'keywords' => 'تأجير سيارات فاخرة, تأجير سيارات الرياض, سيارة مع سائق, LUA Car Rental',
                            'ogImage' => '/images/site/hero.webp',
                            'noIndex' => false,
                        ],
                        'fleet' => [
                            'titleAr' => 'أسطولنا — سيارات فاخرة وعائلية للإيجار',
                            'titleEn' => 'Our Fleet — Luxury, Executive & SUV Rentals',
                            'descriptionAr' => 'استعرض أسطول لوا لتأجير السيارات الفاخرة والعائلية في السعودية — مرسيدس S-Class، بي إم دبليو الفئة السابعة، جمس يوكن، وتاهو بأفضل الأسعار اليومية والشهرية.',
                            'descriptionEn' => 'Explore LUA luxury sedans, SUVs, and VIP vans including Mercedes S-Class, BMW 7 Series, and GMC Yukon.',
                            'keywords' => 'أسطول لوا, ايجار مرسيدس الرياض, ايجار جمس يوكن, luxury fleet KSA',
                            'ogImage' => '/images/site/corporate.webp',
                            'noIndex' => false,
                        ],
                        'about' => [
                            'titleAr' => 'من نحن — قصة ورؤية لوا لتأجير السيارات',
                            'titleEn' => 'About Us — LUA Car Rental Saudi Arabia',
                            'descriptionAr' => 'تعرّف على لوا لتأجير السيارات — رؤيتنا، رسالتنا، قيمنا في الجودة والشفافية والابتكار، وتغطيتنا لأبرز مدن المملكة.',
                            'descriptionEn' => 'Discover LUA Car Rental vision, mission, core values, and nationwide presence across major Saudi cities and airports.',
                            'keywords' => 'من نحن لوا, شركة لوا لتأجير السيارات, about LUA Car Rental',
                            'ogImage' => '/images/site/corporate.webp',
                            'noIndex' => false,
                        ],
                        'services' => [
                            'titleAr' => 'خدماتنا — استقبال المطار، سائق خاص، وتوصيل للموقع',
                            'titleEn' => 'Services — Airport Transfers, Chauffeur & Doorstep Delivery',
                            'descriptionAr' => 'خدمات لوا المتكاملة: استقبال مطارات 24/7، سيارة مع سائق محترف، عقود قصيرة وطويلة الأجل، وتوصيل السيارة لباب منزلك أو فندقك.',
                            'descriptionEn' => '24/7 Saudi airport meet & greet, uniformed chauffeur service, flexible monthly rentals, and doorstep car delivery.',
                            'keywords' => 'خدمة المطار الرياض, سيارة مع سائق جدة, توصيل سيارة, airport chauffeur KSA',
                            'ogImage' => '/images/site/service-airport.webp',
                            'noIndex' => false,
                        ],
                        'booking' => [
                            'titleAr' => 'احجز سيارتك الآن — حجز فوري وتقسيط تابي وتمارا',
                            'titleEn' => 'Book Your Car — Instant Reservation & Installments',
                            'descriptionAr' => 'احجز سيارتك الفاخرة أو العائلية من لوا لتأجير السيارات في خطوات بسيطة مع تقسيط تابي وتمارا بدون فوائد.',
                            'descriptionEn' => 'Reserve your luxury or family car online in minutes with Tabby, Tamara, Tap, and Moyasar payment options.',
                            'keywords' => 'حجز سيارة الرياض, ايجار سيارات تابي تمارا, book car Saudi Arabia',
                            'ogImage' => '/images/site/service-delivery.webp',
                            'noIndex' => false,
                        ],
                        'compare' => [
                            'titleAr' => 'مقارنة السيارات — قارن المواصفات والأسعار',
                            'titleEn' => 'Compare Vehicles — Specs & Rates Side by Side',
                            'descriptionAr' => 'قارن بين سيارات أسطول لوا لتأجير السيارات من حيث الأسعار، المواصفات، السعة، والتقييمات لاختيار السيارة الأنسب لرحلتك.',
                            'descriptionEn' => 'Compare specifications, seating capacity, daily and monthly rates, and features across LUA fleet vehicles.',
                            'keywords' => 'مقارنة سيارات الايجار, مقارنة مرسيدس وبي ام دبليو, compare rental cars',
                            'ogImage' => '/images/site/corporate.webp',
                            'noIndex' => false,
                        ],
                        'faq' => [
                            'titleAr' => 'الأسئلة الشائعة — شروط التأجير والدفع والتأمين',
                            'titleEn' => 'FAQ — Rental Documents, Deposits & Payments',
                            'descriptionAr' => 'إجابات واضحة حول شروط التأجير، العمر المطلوب، الدفع والتقسيط عبر تابي وتمارا، مبلغ الضمان المسترد، وخدمة المطار.',
                            'descriptionEn' => 'Answers about required documents, age limits, Tabby & Tamara installments, refundable deposits, and airport pickups.',
                            'keywords' => 'اسئلة تاجير السيارات السعودية, مبلغ الضمان, شروط الايجار لوا',
                            'ogImage' => '/images/site/service-chauffeur.webp',
                            'noIndex' => false,
                        ],
                        'contact' => [
                            'titleAr' => 'تواصل معنا — خدمة العملاء والحجوزات 24/7',
                            'titleEn' => 'Contact Us — LUA Reservations & Support',
                            'descriptionAr' => 'تواصل مع فريق لوا لتأجير السيارات عبر الواتساب أو الهاتف أو نموذج التواصل السريع في الرياض وجدة والدمام والعلا.',
                            'descriptionEn' => 'Get in touch with LUA Car Rental via WhatsApp, phone, or inquiry form for individual and corporate bookings.',
                            'keywords' => 'رقم لوا لتاجير السيارات, تواصل مع لوا, حجز واتساب سيارات',
                            'ogImage' => '/images/site/map-dark.webp',
                            'noIndex' => false,
                        ],
                        'privacy' => [
                            'titleAr' => 'سياسة الخصوصية — حماية البيانات الشخصية',
                            'titleEn' => 'Privacy Policy — LUA Car Rental',
                            'descriptionAr' => 'سياسة الخصوصية لشركة لوا لتأجير السيارات وحماية البيانات وفق نظام حماية البيانات الشخصية السعودي PDPL.',
                            'descriptionEn' => 'How LUA Car Rental protects personal information in compliance with Saudi PDPL.',
                            'keywords' => 'سياسة الخصوصية لوا, PDPL السعودية',
                            'ogImage' => '/images/site/service-flexible.webp',
                            'noIndex' => false,
                        ],
                        'terms' => [
                            'titleAr' => 'الشروط والأحكام — ضوابط الإيجار والتأمين',
                            'titleEn' => 'Terms & Conditions — LUA Car Rental',
                            'descriptionAr' => 'الشروط والأحكام المنظمة للحجز واستخدام المركبات والتأمين والإلغاء لدى لوا لتأجير السيارات.',
                            'descriptionEn' => 'Rental terms, eligibility, insurance, mileage, and cancellation policies at LUA Car Rental.',
                            'keywords' => 'شروط تاجير السيارات لوا, شروط واحكام',
                            'ogImage' => '/images/site/service-flexible.webp',
                            'noIndex' => false,
                        ],
                    ],
                ],
            ],
            'booking_pricing' => [
                'group' => 'booking_pricing',
                'value' => [
                    'vatEnabled' => true,
                    'vatRate' => 15,
                    'vatLabelAr' => 'ضريبة القيمة المضافة',
                    'vatLabelEn' => 'VAT',
                    'differentCityFee' => 350,
                    'addons' => [
                        [
                            'id' => 'chauffeur',
                            'label' => 'سائق محترف',
                            'labelEn' => 'Professional Chauffeur',
                            'desc' => 'سائق بزي رسمي طوال مدة الحجز',
                            'descEn' => 'Uniformed chauffeur throughout your booking',
                            'price' => 450,
                            'flat' => false,
                            'enabled' => true,
                        ],
                        [
                            'id' => 'fullInsurance',
                            'label' => 'تغطية تأمينية شاملة',
                            'labelEn' => 'Full Comprehensive Insurance',
                            'desc' => 'حماية إضافية وتقليل نسبة التحمل',
                            'descEn' => 'Extra protection and reduced deductible',
                            'price' => 120,
                            'flat' => false,
                            'enabled' => true,
                        ],
                        [
                            'id' => 'airportMeet',
                            'label' => 'استقبال وتوصيل المطار VIP',
                            'labelEn' => 'VIP Airport Meet & Greet',
                            'desc' => 'استقبال من صالة الوصول مع المساعدة في الأمتعة',
                            'descEn' => 'Arrival hall reception with luggage assistance',
                            'price' => 250,
                            'flat' => true,
                            'enabled' => true,
                        ],
                        [
                            'id' => 'childSeat',
                            'label' => 'مقعد أطفال آمن',
                            'labelEn' => 'Child Safety Seat',
                            'desc' => 'مقعد أطفال معتمد ومثبت مسبقًا',
                            'descEn' => 'Certified child seat pre-installed',
                            'price' => 45,
                            'flat' => false,
                            'enabled' => true,
                        ],
                    ],
                ],
            ],
            'notifications' => [
                'group' => 'notifications',
                'value' => [
                    'whatsappEnabled' => true,
                    'whatsappFromNumber' => '966920019209',
                    'whatsappProvider' => 'log',
                    'whatsappApiUrl' => '',
                    'whatsappPhoneNumberId' => '',
                    'whatsappToken' => '',
                    'whatsappTemplateAr' => "مرحبًا {customer_name} 🌟\nتم تأكيد حجزكم في لوا لتأجير السيارات بنجاح!\n• الرقم المرجعي: {reference}\n• السيارة: {vehicle_name}\n• الاستلام: {city} — {pickup_location} ({pickup_date})\n• الإجمالي: {total} ر.س\nواتساب خدمة العملاء: +966 9200 19209",
                    'emailEnabled' => true,
                    'emailFromName' => 'لوا لتأجير السيارات | LUA',
                    'emailFromAddress' => 'reservations@luacar.sa',
                    'smtpHost' => '',
                    'smtpPort' => 587,
                    'smtpEncryption' => 'tls',
                    'smtpUsername' => '',
                    'smtpPassword' => '',
                    'emailSubjectAr' => 'تأكيد حجزك رقم {reference} — لوا لتأجير السيارات',
                ],
            ],
        ];

        foreach ($settingsPayload as $key => $entry) {
            SiteSetting::updateOrCreate(
                ['key' => $key],
                ['group' => $entry['group'], 'value' => $entry['value']]
            );
        }

        // 3. Vehicles & Reviews
        $vehicleEnMap = $raw['VEHICLE_EN'] ?? [];
        $reviewsMap = $raw['VEHICLE_REVIEWS'] ?? [];
        $vehicleIdsBySlug = [];

        foreach ($raw['VEHICLES'] as $idx => $v) {
            $slug = $v['slug'];
            $en = $vehicleEnMap[$slug] ?? [];
            $specs = $v['specs'];
            $specs['transmissionEn'] = $en['transmission'] ?? $specs['transmission'];
            $specs['fuelEn'] = $en['fuel'] ?? $specs['fuel'];
            $specs['engineEn'] = $en['engine'] ?? $specs['engine'];
            $specs['powerEn'] = $en['power'] ?? $specs['power'];
            $specs['driveEn'] = $en['drive'] ?? $specs['drive'];

            $gallery = [];
            $enCaptions = $en['captions'] ?? [];
            foreach (($v['gallery'] ?? []) as $gIdx => $img) {
                $gallery[] = [
                    'src' => $img['src'],
                    'alt' => $img['alt'],
                    'caption' => $img['caption'],
                    'captionEn' => $enCaptions[$gIdx] ?? $img['caption'],
                    'kind' => $img['kind'] ?? 'studio',
                ];
            }

            $vehicle = Vehicle::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $v['name'],
                    'make' => $v['make'],
                    'model' => $v['model'],
                    'category' => $v['category'],
                    'body' => $v['body'],
                    'body_en' => $en['body'] ?? $v['body'],
                    'image' => $v['image'],
                    'alt' => $v['alt'] ?? $v['name'],
                    'tagline' => $v['tagline'],
                    'tagline_en' => $en['tagline'] ?? $v['tagline'],
                    'description' => $v['description'],
                    'description_en' => $en['description'] ?? $v['description'],
                    'price_per_day' => $v['pricePerDay'],
                    'price_per_week' => $v['pricePerWeek'],
                    'price_per_month' => $v['pricePerMonth'],
                    'deposit' => $v['deposit'],
                    'daily_km' => $v['dailyKm'],
                    'min_age' => $v['minAge'],
                    'availability' => $v['availability'],
                    'chauffeur_available' => (bool) ($v['chauffeurAvailable'] ?? true),
                    'specs' => $specs,
                    'features' => $v['features'],
                    'features_en' => $en['features'] ?? $v['features'],
                    'gallery' => $gallery,
                    'showcase360' => $v['showcase360'] ?? null,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]
            );

            $vehicleIdsBySlug[$slug] = $vehicle->id;

            // Seed reviews only if none exist yet for this vehicle
            if ($vehicle->reviews()->count() === 0 && isset($reviewsMap[$slug]['reviews'])) {
                foreach ($reviewsMap[$slug]['reviews'] as $rev) {
                    Review::create([
                        'vehicle_id' => $vehicle->id,
                        'author' => $rev['author'],
                        'author_en' => $rev['authorEn'],
                        'city' => $rev['city'],
                        'city_en' => $rev['cityEn'],
                        'rating' => $rev['rating'],
                        'comment' => $rev['comment'],
                        'comment_en' => $rev['commentEn'],
                        'date_label' => $rev['date'] ?? 'حديثًا',
                        'date_label_en' => $rev['dateEn'] ?? 'Recently',
                        'verified' => (bool) ($rev['verified'] ?? true),
                        'is_approved' => true,
                    ]);
                }
            }
        }

        // 4. Services
        $servicesEnMap = $raw['SERVICES_EN'] ?? [];
        foreach ($raw['SERVICES'] as $idx => $srv) {
            $slug = $srv['id'];
            $en = $servicesEnMap[$slug] ?? [];
            Service::updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $srv['title'],
                    'title_en' => $en['title'] ?? $srv['title'],
                    'summary' => $srv['summary'],
                    'summary_en' => $en['summary'] ?? $srv['summary'],
                    'details' => $srv['details'],
                    'details_en' => $en['details'] ?? $srv['details'],
                    'includes' => $srv['includes'],
                    'includes_en' => $en['includes'] ?? $srv['includes'],
                    'steps' => $srv['steps'],
                    'steps_en' => $en['steps'] ?? $srv['steps'],
                    'image' => $srv['image'],
                    'alt' => $srv['alt'] ?? $srv['title'],
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]
            );
        }

        // 5. Cities
        foreach ($raw['CITIES'] as $idx => $c) {
            City::updateOrCreate(
                ['slug' => $c['id']],
                [
                    'name' => $c['name'],
                    'name_en' => $c['nameEn'],
                    'region' => $c['region'],
                    'region_en' => $c['regionEn'],
                    'locations' => $c['locations'],
                    'locations_en' => $c['locationsEn'],
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]
            );
        }

        // 6. Brands
        if (Brand::count() === 0) {
            foreach ($raw['BRANDS'] as $idx => $b) {
                Brand::create([
                    'name' => $b['name'],
                    'logo' => $b['logo'],
                    'height' => $b['height'] ?? 28,
                    'width' => $b['width'] ?? 64,
                    'intrinsic_height' => $b['intrinsicHeight'] ?? 64,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]);
            }
        }

        // 7. FAQ Groups
        $faqEnById = [];
        foreach (($raw['FAQ_GROUPS_EN'] ?? []) as $fg) {
            $faqEnById[$fg['id']] = $fg;
        }
        foreach ($raw['FAQ_GROUPS'] as $idx => $group) {
            $slug = $group['id'];
            $enGroup = $faqEnById[$slug] ?? [];
            $items = [];
            foreach ($group['items'] as $itemIdx => $item) {
                $enItem = $enGroup['items'][$itemIdx] ?? [];
                $items[] = [
                    'q' => $item['q'],
                    'qEn' => $enItem['q'] ?? $item['q'],
                    'a' => $item['a'],
                    'aEn' => $enItem['a'] ?? $item['a'],
                ];
            }
            FaqGroup::updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $group['title'],
                    'title_en' => $enGroup['title'] ?? $group['title'],
                    'items' => $items,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]
            );
        }

        // 8. Sample Bookings & Inquiries for Dashboard Initial State
        if (Booking::count() === 0) {
            Booking::create([
                'reference' => 'LUA-2026-1041',
                'vehicle_id' => $vehicleIdsBySlug['mercedes-s-class'] ?? null,
                'user_id' => $sampleCustomer->id,
                'vehicle_slug' => 'mercedes-s-class',
                'vehicle_name' => 'Mercedes S-Class',
                'city' => 'الرياض',
                'pickup_location' => 'مطار الملك خالد الدولي',
                'assigned_branch' => 'الرياض — مطار الملك خالد الدولي',
                'pickup_date' => '2026-12-10',
                'dropoff_date' => '2026-12-13',
                'days' => 3,
                'with_chauffeur' => true,
                'addons' => [
                    ['id' => 'full-insurance', 'title' => 'تغطية تأمينية شاملة', 'pricePerDay' => 95],
                ],
                'payment_method' => 'tabby',
                'subtotal' => 7185,
                'vat' => 1078,
                'total' => 8263,
                'deposit' => 3000,
                'customer_name' => 'سلطان القحطاني',
                'customer_phone' => '+966 55 123 4567',
                'customer_email' => 'customer@luacar.sa',
                'id_type' => 'saudi',
                'id_number' => '1088445566',
                'date_of_birth' => '1993-05-14',
                'license_number' => 'SA-LIC-998877',
                'flight_number' => 'SV 1024',
                'notes' => 'استقبال عند صالة القدوم الدولية',
                'status' => 'confirmed',
                'handover_status' => 'preparing',
                'confirmed_at' => now()->subHours(5),
                'admin_notes' => 'تم تعيين السائق وتأكيد جاهزية السيارة.',
            ]);

            Booking::create([
                'reference' => 'LUA-2026-1042',
                'vehicle_id' => $vehicleIdsBySlug['gmc-yukon'] ?? null,
                'vehicle_slug' => 'gmc-yukon',
                'vehicle_name' => 'GMC Yukon',
                'city' => 'العلا',
                'pickup_location' => 'مطار العلا الدولي',
                'assigned_branch' => 'العلا — مطار العلا الدولي',
                'pickup_date' => '2026-12-14',
                'dropoff_date' => '2026-12-18',
                'days' => 4,
                'with_chauffeur' => false,
                'addons' => [
                    ['id' => 'child-seat', 'title' => 'مقعد أطفال أمان', 'pricePerDay' => 55],
                ],
                'payment_method' => 'tamara',
                'subtotal' => 4820,
                'vat' => 723,
                'total' => 5543,
                'deposit' => 2500,
                'customer_name' => 'فهد الشمري',
                'customer_phone' => '+966 50 987 6543',
                'customer_email' => 'fahad@example.sa',
                'id_type' => 'saudi',
                'id_number' => '1044332211',
                'date_of_birth' => '1989-11-02',
                'license_number' => 'SA-LIC-445500',
                'notes' => 'رحلة عائلية — يرجى تجهيز مقعد الأطفال.',
                'status' => 'pending',
                'handover_status' => 'pending',
            ]);

            Booking::create([
                'reference' => 'LUA-2026-1043',
                'vehicle_id' => $vehicleIdsBySlug['bmw-5-series'] ?? null,
                'vehicle_slug' => 'bmw-5-series',
                'vehicle_name' => 'BMW 5 Series',
                'city' => 'جدة',
                'pickup_location' => 'مطار الملك عبدالعزيز الدولي (الصالة الجديدة)',
                'assigned_branch' => 'جدة — مطار الملك عبدالعزيز الدولي (الصالة الجديدة)',
                'pickup_date' => '2026-12-01',
                'dropoff_date' => '2026-12-04',
                'days' => 3,
                'with_chauffeur' => false,
                'addons' => [],
                'payment_method' => 'moyasar',
                'subtotal' => 2850,
                'vat' => 428,
                'total' => 3278,
                'deposit' => 2000,
                'customer_name' => 'سارة المنصور',
                'customer_phone' => '+966 54 321 7788',
                'customer_email' => 'sarah@example.sa',
                'id_type' => 'resident',
                'id_number' => '2099887766',
                'date_of_birth' => '1995-03-19',
                'license_number' => 'RES-LIC-771122',
                'status' => 'completed',
                'handover_status' => 'returned',
            ]);

            Booking::create([
                'reference' => 'LUA-2026-1044',
                'vehicle_id' => $vehicleIdsBySlug['mercedes-s-class'] ?? null,
                'user_id' => $sampleCustomer->id,
                'vehicle_slug' => 'mercedes-s-class',
                'vehicle_name' => 'Mercedes S-Class',
                'city' => 'الرياض',
                'pickup_location' => 'فرع طريق الملك فهد',
                'assigned_branch' => 'الرياض — فرع طريق الملك فهد',
                'pickup_date' => '2026-11-20',
                'dropoff_date' => '2026-11-22',
                'days' => 2,
                'with_chauffeur' => false,
                'addons' => [
                    ['id' => 'airportMeet', 'title' => 'استقبال وتوصيل المطار VIP', 'pricePerDay' => 250, 'flat' => true],
                ],
                'payment_method' => 'tap',
                'subtotal' => 4200,
                'coupon_code' => 'LUA10',
                'discount_amount' => 420,
                'vat_rate' => 15,
                'vat' => 567,
                'total' => 4347,
                'deposit' => 3000,
                'customer_name' => 'سلطان القحطاني',
                'customer_phone' => '0551234567',
                'customer_email' => 'customer@luacar.sa',
                'id_type' => 'saudi',
                'id_number' => '1088445566',
                'date_of_birth' => '1993-05-14',
                'license_number' => 'SA-LIC-998877',
                'status' => 'completed',
                'handover_status' => 'returned',
                'admin_notes' => 'عميل متكرر — تم تطبيق خصم LUA10.',
            ]);

            Booking::create([
                'reference' => 'LUA-2026-1045',
                'vehicle_id' => $vehicleIdsBySlug['bmw-7-series'] ?? null,
                'user_id' => $sampleCustomer->id,
                'vehicle_slug' => 'bmw-7-series',
                'vehicle_name' => 'BMW 7 Series',
                'city' => 'الرياض',
                'pickup_location' => 'مطار الملك خالد الدولي',
                'assigned_branch' => 'الرياض — مطار الملك خالد الدولي',
                'pickup_date' => '2026-12-05',
                'dropoff_date' => '2026-12-07',
                'days' => 2,
                'with_chauffeur' => true,
                'addons' => [
                    ['id' => 'chauffeur', 'title' => 'سائق محترف', 'pricePerDay' => 450, 'flat' => false],
                ],
                'payment_method' => 'tabby',
                'subtotal' => 4300,
                'vat_rate' => 15,
                'vat' => 645,
                'total' => 4945,
                'deposit' => 3000,
                'customer_name' => 'سلطان القحطاني',
                'customer_phone' => '+966 55 123 4567',
                'customer_email' => 'customer@luacar.sa',
                'id_type' => 'saudi',
                'id_number' => '1088445566',
                'date_of_birth' => '1993-05-14',
                'license_number' => 'SA-LIC-998877',
                'status' => 'confirmed',
                'handover_status' => 'ready',
                'confirmed_at' => now()->subHours(2),
            ]);

            Booking::create([
                'reference' => 'LUA-2026-1046',
                'vehicle_id' => $vehicleIdsBySlug['gmc-yukon'] ?? null,
                'vehicle_slug' => 'gmc-yukon',
                'vehicle_name' => 'GMC Yukon',
                'city' => 'جدة',
                'pickup_location' => 'حي الروضة',
                'assigned_branch' => 'جدة — حي الروضة',
                'pickup_date' => '2026-12-08',
                'dropoff_date' => '2026-12-10',
                'days' => 2,
                'with_chauffeur' => false,
                'addons' => [
                    ['id' => 'fullInsurance', 'title' => 'تغطية تأمينية شاملة', 'pricePerDay' => 120, 'flat' => false],
                ],
                'payment_method' => 'tamara',
                'subtotal' => 2540,
                'vat_rate' => 15,
                'vat' => 381,
                'total' => 2921,
                'deposit' => 2500,
                'customer_name' => 'سارة المنصور',
                'customer_phone' => '+966 54 321 7788',
                'customer_email' => 'sarah@example.sa',
                'id_type' => 'resident',
                'id_number' => '2099887766',
                'date_of_birth' => '1995-03-19',
                'license_number' => 'RES-LIC-771122',
                'status' => 'confirmed',
                'handover_status' => 'pending',
                'confirmed_at' => now()->subDay(),
            ]);

            Booking::create([
                'reference' => 'LUA-2026-AB101',
                'vehicle_id' => $vehicleIdsBySlug['mercedes-s-class'] ?? null,
                'vehicle_slug' => 'mercedes-s-class',
                'vehicle_name' => 'Mercedes S-Class',
                'city' => 'الرياض',
                'pickup_location' => 'حي السفارات',
                'assigned_branch' => 'الرياض — حي السفارات',
                'pickup_date' => '2026-12-19',
                'dropoff_date' => '2026-12-21',
                'days' => 2,
                'with_chauffeur' => false,
                'addons' => [],
                'payment_method' => 'tabby',
                'subtotal' => 3700,
                'vat_rate' => 15,
                'vat' => 555,
                'total' => 4255,
                'deposit' => 3000,
                'customer_name' => 'خالد الزهراني',
                'customer_phone' => '+966 56 777 8899',
                'customer_email' => 'khalid@example.sa',
                'id_type' => 'saudi',
                'id_number' => '1077665544',
                'date_of_birth' => '1991-07-22',
                'license_number' => 'SA-LIC-553311',
                'notes' => 'توقف العميل عند شاشة اختيار الدفع قبل الإتمام',
                'status' => 'abandoned',
                'handover_status' => 'pending',
                'abandoned_at' => now()->subMinutes(35),
            ]);
        }

        if (Coupon::count() === 0) {
            Coupon::create([
                'code' => 'LUA10',
                'title' => 'خصم ترحيبي 10% على الحجوزات',
                'discount_type' => 'percentage',
                'discount_value' => 10,
                'max_discount_amount' => 500,
                'min_order_amount' => 1000,
                'max_uses' => 100,
                'used_count' => 1,
                'is_active' => true,
                'notes' => 'كوبون عام للتسويق والمناسبات',
            ]);

            Coupon::create([
                'code' => 'VIP-SULTAN15',
                'title' => 'خصم ولاء خاص لسلطان القحطاني (عميل متكرر)',
                'discount_type' => 'percentage',
                'discount_value' => 15,
                'max_discount_amount' => 1000,
                'min_order_amount' => 0,
                'max_uses' => 3,
                'used_count' => 0,
                'customer_name' => 'سلطان القحطاني',
                'customer_phone' => '+966 55 123 4567',
                'customer_email' => 'sultan@example.sa',
                'is_active' => true,
                'notes' => 'ممنوح تلقائياً لتكرار الحجز مع لوا',
            ]);
        }

        if (Inquiry::count() === 0) {
            Inquiry::create([
                'type' => 'corporate',
                'name' => 'شركة الرواد للتطوير العقاري',
                'phone' => '+966 55 889 1122',
                'email' => 'fleet@alrowad.sa',
                'subject' => 'طلب عقد تأجير شهري لـ 5 سيارات أعمال',
                'message' => 'نرغب في الحصول على عرض سعر لعقد شهري يشمل 3 سيارات Mercedes E200 وسيارتين GMC Yukon في الرياض.',
                'status' => 'new',
            ]);

            Inquiry::create([
                'type' => 'general',
                'name' => 'عبدالعزيز الدوسري',
                'phone' => '+966 50 443 2211',
                'email' => 'abdulaziz@example.sa',
                'subject' => 'استفسار عن خدمة المطار مع سائق',
                'message' => 'هل تتوفر خدمة استقبال من مطار الدمام وتوصيل للخبر لسيارة BMW 7 Series يوم الجمعة القادم؟',
                'vehicle_slug' => 'bmw-7-series',
                'status' => 'read',
            ]);
        }
    }
}
