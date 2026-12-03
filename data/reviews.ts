import type { VehicleReview } from "@/types";

export interface VehicleRatingBundle {
  rating: number;
  count: number;
  reviews: VehicleReview[];
}

export const VEHICLE_REVIEWS: Record<string, VehicleRatingBundle> = {
  "mercedes-s-class": {
    rating: 4.9,
    count: 48,
    reviews: [
      {
        id: "s-1",
        author: "سلطان القحطاني",
        authorEn: "Sultan Al-Qahtani",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 5,
        date: "منذ يومين",
        dateEn: "2 days ago",
        comment:
          "سيارة في قمة الفخامة والهدوء، وصلت نظيفة تمامًا وفي الموعد المحدد لمطار الملك خالد. تجربة تليق برجال الأعمال.",
        commentEn:
          "Exceptional vehicle and service. Delivered spotless and right on time at King Khalid Airport. Truly first-class.",
        verified: true,
      },
      {
        id: "s-2",
        author: "سارة المنصور",
        authorEn: "Sarah Al-Mansour",
        city: "جدة",
        cityEn: "Jeddah",
        rating: 5,
        date: "منذ أسبوع",
        dateEn: "1 week ago",
        comment:
          "حجزتها مع سائق لرحلة عمل لمدة 3 أيام وكانت الراحة والخصوصية استثنائية. سأتعامل مع لوا مجددًا بكل تأكيد.",
        commentEn:
          "Booked with a chauffeur for a 3-day business trip. Comfort, quietness, and professionalism were unmatched.",
        verified: true,
      },
      {
        id: "s-3",
        author: "مايكل براون",
        authorEn: "Michael Brown",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 5,
        date: "منذ أسبوعين",
        dateEn: "2 weeks ago",
        comment:
          "خدمة احترافية جدًا وسهولة في الدفع والتقسيط عبر تابي. المقصورة الخلفية مريحة لأبعد حد.",
        commentEn:
          "Seamless booking and Tabby payment options. The rear executive cabin performed flawlessly throughout my stay.",
        verified: true,
      },
    ],
  },
  "bmw-5-series": {
    rating: 4.8,
    count: 36,
    reviews: [
      {
        id: "b5-1",
        author: "عبدالله العتيبي",
        authorEn: "Abdullah Al-Otaibi",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 5,
        date: "منذ 3 أيام",
        dateEn: "3 days ago",
        comment:
          "قيادة سلسة جدًا وشكل أنيق للاجتماعات في كافد. تسليم واستلام سريع بدون أي تعقيد.",
        commentEn:
          "Super smooth drive and sharp executive presence for meetings in KAFD. Fast handover with zero hassle.",
        verified: true,
      },
      {
        id: "b5-2",
        author: "نورة الدوسري",
        authorEn: "Noura Al-Dosari",
        city: "الدمام",
        cityEn: "Dammam",
        rating: 5,
        date: "منذ أسبوع",
        dateEn: "1 week ago",
        comment:
          "السيارة موديل حديث ومجهزة بكل أنظمة الأمان. أعجبني جدًا خيار التوصيل للفندق.",
        commentEn:
          "Brand-new condition with all modern safety tech. Loved the doorstep hotel delivery service.",
        verified: true,
      },
    ],
  },
  "gmc-yukon": {
    rating: 4.9,
    count: 54,
    reviews: [
      {
        id: "yk-1",
        author: "فهد الشمري",
        authorEn: "Fahad Al-Shammari",
        city: "العلا",
        cityEn: "AlUla",
        rating: 5,
        date: "منذ 4 أيام",
        dateEn: "4 days ago",
        comment:
          "مثالية جدًا لرحلتنا العائلية إلى العلا، التكييف ممتاز والمساحة كافية لـ 7 أشخاص مع الشنط بكل راحة.",
        commentEn:
          "Perfect for our family trip to AlUla. Ice-cold A/C and generous room for 7 passengers and all luggage.",
        verified: true,
      },
      {
        id: "yk-2",
        author: "خالد الحربي",
        authorEn: "Khalid Al-Harbi",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 5,
        date: "منذ أسبوعين",
        dateEn: "2 weeks ago",
        comment:
          "حجزناها لوفد رسمي وكانت نظيفة ومهيبة على الطريق. فريق لوا متعاون جدًا.",
        commentEn:
          "Booked for an official delegation—immaculate condition and commanding road presence. Very responsive team.",
        verified: true,
      },
    ],
  },
  "mercedes-e200": {
    rating: 4.8,
    count: 31,
    reviews: [
      {
        id: "e2-1",
        author: "طارق الزهراني",
        authorEn: "Tariq Al-Zahrani",
        city: "جدة",
        cityEn: "Jeddah",
        rating: 5,
        date: "منذ 5 أيام",
        dateEn: "5 days ago",
        comment:
          "توازن ممتاز بين الفخامة والسعر. الإضاءة الداخلية والسقف البانورامي أضافت متعة للقيادة في جدة.",
        commentEn:
          "Great balance of luxury and value. The ambient lighting and panoramic roof made driving around Jeddah a joy.",
        verified: true,
      },
      {
        id: "e2-2",
        author: "ريم السبيعي",
        authorEn: "Reem Al-Subaie",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 4,
        date: "منذ 10 أيام",
        dateEn: "10 days ago",
        comment:
          "سيارة راقية جدًا واقتصادية، وخدمة العملاء عبر الواتساب سريعة وممتازة.",
        commentEn:
          "Refined and fuel-efficient sedan, and the WhatsApp support team responded within minutes.",
        verified: true,
      },
    ],
  },
  "bmw-7-series": {
    rating: 5.0,
    count: 27,
    reviews: [
      {
        id: "b7-1",
        author: "فيصل آل سعود",
        authorEn: "Faisal Al-Saud",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 5,
        date: "منذ 3 أيام",
        dateEn: "3 days ago",
        comment:
          "مستوى آخر تمامًا من الفخامة! الأبواب الكهربائية وشاشات المقعد الخلفي تجربة لا تُنسى.",
        commentEn:
          "Another level of flagship luxury. The automatic doors and rear lounge screens are unforgettable.",
        verified: true,
      },
      {
        id: "b7-2",
        author: "ديفيد كلارك",
        authorEn: "David Clark",
        city: "جدة",
        cityEn: "Jeddah",
        rating: 5,
        date: "منذ أسبوعين",
        dateEn: "2 weeks ago",
        comment:
          "أفضل تجربة تأجير سيارات فاخرة جربتها في المملكة. السيارة كأنها جديدة تمامًا.",
        commentEn:
          "Best luxury car rental experience I have had in Saudi Arabia. Felt straight out of the showroom.",
        verified: true,
      },
    ],
  },
  "chevrolet-tahoe": {
    rating: 4.8,
    count: 42,
    reviews: [
      {
        id: "th-1",
        author: "محمد الغامدي",
        authorEn: "Mohammed Al-Ghamdi",
        city: "مكة المكرمة",
        cityEn: "Makkah",
        rating: 5,
        date: "منذ 6 أيام",
        dateEn: "6 days ago",
        comment:
          "واسعة جدًا ومريحة للتنقل بين جدة ومكة والمدينة مع العائلة. 8 مقاعد حقيقية مريحة.",
        commentEn:
          "Very spacious and comfortable for family travel between Jeddah, Makkah, and Madinah. True 8-seater comfort.",
        verified: true,
      },
      {
        id: "th-2",
        author: "عمر البقمي",
        authorEn: "Omar Al-Buqami",
        city: "الدمام",
        cityEn: "Dammam",
        rating: 5,
        date: "منذ أسبوعين",
        dateEn: "2 weeks ago",
        comment:
          "ثبات ممتاز على الخطوط السريعة وتوصيل في الوقت المحدد دون أي تأخير.",
        commentEn:
          "Rock-solid highway stability and punctual doorstep handover.",
        verified: true,
      },
    ],
  },
  "lexus-es-250": {
    rating: 4.9,
    count: 39,
    reviews: [
      {
        id: "lx-1",
        author: "بندر العنزي",
        authorEn: "Bandar Al-Anazi",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 5,
        date: "منذ 4 أيام",
        dateEn: "4 days ago",
        comment:
          "هدوء وعزل صوتي مذهل وتكييف مقاعد ممتاز في النهار. خياري المفضل دائمًا.",
        commentEn:
          "Remarkable cabin quietness and ventilated seats that are a lifesaver in midday heat. Always my go-to.",
        verified: true,
      },
      {
        id: "lx-2",
        author: "هند الشهري",
        authorEn: "Hind Al-Shehri",
        city: "جدة",
        cityEn: "Jeddah",
        rating: 5,
        date: "منذ أسبوع",
        dateEn: "1 week ago",
        comment:
          "مريحة جدًا وسلسة في القيادة، وسعرها مناسب مع تقسيط تمارا.",
        commentEn:
          "Silky smooth drive and great value, especially with Tamara installment option.",
        verified: true,
      },
    ],
  },
  "ford-taurus": {
    rating: 4.7,
    count: 51,
    reviews: [
      {
        id: "ft-1",
        author: "يوسف المالكي",
        authorEn: "Youssef Al-Malki",
        city: "الرياض",
        cityEn: "Riyadh",
        rating: 5,
        date: "منذ يومين",
        dateEn: "2 days ago",
        comment:
          "أفضل قيمة مقابل السعر! الشاشة الكبيرة والسقف البانورامي والمساحة الخلفية ممتازة جدًا.",
        commentEn:
          "Best value for money! Big screen, panoramic roof, and surprisingly roomy rear seats.",
        verified: true,
      },
      {
        id: "ft-2",
        author: "أحمد السالم",
        authorEn: "Ahmed Al-Salem",
        city: "الدمام",
        cityEn: "Dammam",
        rating: 4,
        date: "منذ 9 أيام",
        dateEn: "9 days ago",
        comment:
          "استأجرتها لأسبوع عمل وكانت اقتصادية ومريحة جدًا وإجراءات العقد سريعة.",
        commentEn:
          "Rented for a business week—economical, comfortable, and quick contract process.",
        verified: true,
      },
    ],
  },
  "mercedes-vito": {
    rating: 4.9,
    count: 29,
    reviews: [
      {
        id: "vt-1",
        author: "ماجد المطيري",
        authorEn: "Majed Al-Mutairi",
        city: "المدينة المنورة",
        cityEn: "Madinah",
        rating: 5,
        date: "منذ 5 أيام",
        dateEn: "5 days ago",
        comment:
          "استأجرناها مع سائق لاستقبال العائلة من المطار، سعة الحقائب رائعة والتكييف الخلفي ممتاز.",
        commentEn:
          "Booked with a chauffeur for family airport pickup—fantastic luggage capacity and strong rear A/C.",
        verified: true,
      },
      {
        id: "vt-2",
        author: "ليلى الحسن",
        authorEn: "Layla Al-Hassan",
        city: "جدة",
        cityEn: "Jeddah",
        rating: 5,
        date: "منذ أسبوعين",
        dateEn: "2 weeks ago",
        comment:
          "مريحة جدًا للرحلات الجماعية وخصوصية الزجاج المعتم أعطتنا راحة تامة.",
        commentEn:
          "Super comfortable for group transfers and the tinted privacy glass made the ride relaxing.",
        verified: true,
      },
    ],
  },
};

export function getVehicleReviews(slug: string): VehicleRatingBundle {
  return (
    VEHICLE_REVIEWS[slug] ?? {
      rating: 4.9,
      count: 24,
      reviews: VEHICLE_REVIEWS["mercedes-s-class"].reviews,
    }
  );
}
