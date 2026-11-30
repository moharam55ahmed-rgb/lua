import type { FaqGroup, LegalSection } from "@/types";

export const VEHICLE_EN: Record<
  string,
  {
    body: string;
    tagline: string;
    description: string[];
    transmission: string;
    fuel: string;
    engine: string;
    power: string;
    drive: string;
    features: string[];
    captions: string[];
  }
> = {
  "mercedes-s-class": {
    body: "Sedan",
    tagline: "The pinnacle of executive luxury and whisper-quiet refinement.",
    description: [
      "The Mercedes-Benz S-Class sets the gold standard for First Class travel, offering an expansive leather-trimmed cabin and AIRMATIC air suspension that glides effortlessly across Saudi highways and city boulevards.",
      "Equipped with advanced safety technology, multi-zone climate control tailored for the region, and available for both self-drive and professional chauffeur bookings.",
    ],
    transmission: "9-Speed Automatic",
    fuel: "Mild-Hybrid Petrol",
    engine: "3.0L Inline-6 Turbo",
    power: "442 HP",
    drive: "4MATIC AWD",
    features: [
      "Executive rear seats with massage & ventilation",
      "Burmester 3D Surround Sound System",
      "64-color active ambient interior lighting",
      "MBUX display with Apple CarPlay & Android Auto",
      "360° camera & active parking assist",
      "Electric rear and side privacy sunblinds",
    ],
    captions: [
      "Royal black exterior finish",
      "First-class reception and delivery experience",
      "Available with a professional chauffeur",
    ],
  },
  "bmw-5-series": {
    body: "Sedan",
    tagline: "Precision driving dynamics paired with executive composure.",
    description: [
      "The BMW 5 Series balances refined executive presence with signature German agility, making it the ideal choice for business meetings, corporate visits, and effortless city driving.",
      "Features the modern BMW Curved Display, exceptional cabin acoustics, and supportive seats built for long-distance comfort.",
    ],
    transmission: "8-Speed Automatic",
    fuel: "Petrol",
    engine: "2.0L 4-Cyl Turbo",
    power: "208 HP",
    drive: "RWD",
    features: [
      "BMW Curved Display with smart navigation",
      "Power leather seats with memory settings",
      "Adaptive cruise control & lane keeping assist",
      "Wireless charging & Apple CarPlay",
      "Keyless entry & push-button start",
      "Front/rear parking sensors & HD rear camera",
    ],
    captions: [
      "BMW 5 Series — Business Class",
      "Direct doorstep delivery to hotel or office",
      "Seamless airport meet & greet service",
    ],
  },
  "gmc-yukon": {
    body: "SUV",
    tagline: "Commanding presence and spacious family luxury on every road.",
    description: [
      "The GMC Yukon offers generous three-row seating for up to 7 passengers plus ample luggage room—making it a favorite for families, VIP delegations, and intercity trips between Riyadh, AlUla, and Jeddah.",
      "Powered by a confident V8 engine with advanced suspension for effortless highway stability and comfort.",
    ],
    transmission: "10-Speed Automatic",
    fuel: "Petrol",
    engine: "6.2L V8",
    power: "420 HP",
    drive: "4WD",
    features: [
      "3 rows of premium leather seating (7 passengers)",
      "Powerful tri-zone climate control for Saudi weather",
      "Rear entertainment & USB-C ports in every row",
      "Hands-free power liftgate",
      "HD Surround Vision & blind-spot alerts",
      "Generous luggage space for airport transfers",
    ],
    captions: [
      "GMC Yukon — Luxury Full-Size SUV",
      "Ideal for official delegations & corporate fleets",
      "Flexible daily, weekly & monthly plans",
    ],
  },
  "mercedes-e200": {
    body: "Sedan",
    tagline: "Contemporary Mercedes elegance with everyday business comfort.",
    description: [
      "The Mercedes-Benz E200 blends timeless prestige with modern driver-assistance technology in a well-balanced executive sedan built for business and refined city travel.",
      "Its quiet cabin and efficient powertrain deliver a smooth, dependable experience on every journey.",
    ],
    transmission: "9-Speed Automatic",
    fuel: "Mild-Hybrid Petrol",
    engine: "2.0L 4-Cyl Turbo",
    power: "204 HP",
    drive: "RWD",
    features: [
      "AMG Line exterior and interior styling",
      "Ambient lighting & panoramic sunroof",
      "MBUX infotainment with voice commands",
      "Active Brake Assist & blind-spot monitoring",
      "Comfort seats with power lumbar support",
      "Rear camera & advanced parking sensors",
    ],
    captions: [
      "Mercedes E200 — Business Class",
      "Distinctive presence across Saudi cities",
      "Fast delivery directly to your location",
    ],
  },
  "bmw-7-series": {
    body: "Sedan",
    tagline: "Bold architectural design and lounge-grade VIP luxury.",
    description: [
      "The BMW 7 Series redefines modern flagship luxury with a commanding silhouette and a rear cabin crafted like a private lounge, complete with door-integrated touchscreens for seating, climate, and lighting.",
      "Perfect for VIP arrivals, summits, and prestigious occasions in Riyadh, Jeddah, and AlUla.",
    ],
    transmission: "8-Speed Automatic",
    fuel: "Mild-Hybrid Petrol",
    engine: "3.0L Inline-6 Turbo",
    power: "381 HP",
    drive: "RWD",
    features: [
      "Automatic power-assisted doors",
      "Reclining executive rear seats with leg rest",
      "Illuminated Sky Lounge panoramic roof",
      "Bowers & Wilkins premium surround audio",
      "BMW Interaction Bar ambient lighting",
      "Adaptive 2-axle air suspension",
    ],
    captions: [
      "BMW 7 Series — First Class",
      "First-class hospitality for VIPs & delegations",
      "Direct reception from international terminals",
    ],
  },
  "chevrolet-tahoe": {
    body: "SUV",
    tagline: "Generous 8-seat capacity and dependable long-distance comfort.",
    description: [
      "The Chevrolet Tahoe delivers a practical blend of luxury, interior space, and highway capability with three full rows equipped for the whole family or executive teams.",
      "An ideal choice for Makkah and Madinah journeys, family travel, and scenic AlUla road trips.",
    ],
    transmission: "10-Speed Automatic",
    fuel: "Petrol",
    engine: "5.3L V8",
    power: "355 HP",
    drive: "4WD",
    features: [
      "Seating for up to 8 passengers with ample legroom",
      "Large center touchscreen with navigation & CarPlay",
      "Independent rear cabin climate control",
      "9-speaker Bose premium audio system",
      "Surround-view camera & safety suite",
      "Power-folding rear seats for flexible cargo",
    ],
    captions: [
      "Chevrolet Tahoe — Full-Size SUV",
      "Short- and long-term flexible rental options",
      "Trusted in corporate & government contracts",
    ],
  },
  "lexus-es-250": {
    body: "Sedan",
    tagline: "Whisper-quiet Japanese luxury and renowned reliability.",
    description: [
      "The Lexus ES 250 is celebrated for its silky ride quality, remarkable cabin quietness, and refined craftsmanship—making it a relaxing companion for daily commutes and extended business trips.",
      "Equipped with ventilated leather seats, strong climate control, and balanced fuel economy.",
    ],
    transmission: "8-Speed Automatic",
    fuel: "Petrol",
    engine: "2.5L 4-Cylinder",
    power: "204 HP",
    drive: "FWD",
    features: [
      "Ventilated & cooled premium leather seats",
      "Lexus Safety System+ driver assistance",
      "Sunroof & 12.3-inch touchscreen display",
      "Dynamic radar cruise control",
      "Power rear sunshade",
      "Wireless charging, Apple CarPlay & Android Auto",
    ],
    captions: [
      "Lexus ES 250 — Comfort Class",
      "Direct delivery to your home or hotel",
    ],
  },
  "ford-taurus": {
    body: "Sedan",
    tagline: "Spacious, practical executive sedan with outstanding value.",
    description: [
      "The Ford Taurus offers an impressively roomy five-passenger cabin, a large trunk, and modern connectivity—making it a smart choice for both daily travel and monthly corporate rentals.",
      "Well-suited for city errands, practical business trips, and long-term company contracts.",
    ],
    transmission: "8-Speed Automatic",
    fuel: "Petrol",
    engine: "2.0L EcoBoost Turbo",
    power: "232 HP",
    drive: "FWD",
    features: [
      "13.2-inch display with wireless Apple CarPlay",
      "Dual-panel panoramic sunroof",
      "Generous rear legroom for passengers",
      "Blind-spot & rear cross-traffic alerts",
      "Keyless entry & remote engine start",
      "Fuel-efficient turbocharged performance",
    ],
    captions: [
      "Ford Taurus — Comfort Class",
      "Flexible branch pickup or doorstep delivery",
    ],
  },
  "mercedes-vito": {
    body: "Van",
    tagline: "Refined group mobility for families, delegations, and airports.",
    description: [
      "The Mercedes-Benz Vito pairs practical minivan capacity with German safety and comfort, seating up to 8 passengers with generous space for luggage.",
      "A top pick for airport transfers, conference delegations, and family travel across Makkah, Madinah, Jeddah, and Riyadh.",
    ],
    transmission: "9-Speed Automatic",
    fuel: "Diesel / Petrol",
    engine: "2.0L Turbo",
    power: "211 HP",
    drive: "RWD",
    features: [
      "Dual sliding side doors for effortless boarding",
      "High-output rear A/C with vents for every row",
      "Configurable luxury seating with generous legroom",
      "Exceptional luggage and equipment capacity",
      "Tinted privacy glass for official transfers",
      "Available with professional chauffeur service",
    ],
    captions: [
      "Mercedes Vito — Luxury Minivan",
      "Ideal for group and family airport transfers",
      "Available with a dedicated professional chauffeur",
    ],
  },
};

export const SERVICES_EN: Record<
  string,
  {
    title: string;
    summary: string;
    details: string[];
    includes: string[];
    steps: { title: string; text: string }[];
  }
> = {
  airport: {
    title: "Airport Service",
    summary: "Pick-up and drop-off across all Saudi airports.",
    details: [
      "LUA provides seamless airport transfers in luxury vehicles with professional chauffeurs, ensuring a smooth and refined welcome from the moment you land.",
      "Includes personal meet & greet, luggage assistance, real-time flight tracking, and direct transfer to your destination.",
    ],
    includes: [
      "Personal meet & greet at arrivals with luggage assistance",
      "Live flight tracking with automatic adjustment for delays",
      "Modern luxury vehicles stocked with chilled refreshments",
      "Coverage across Riyadh, Jeddah, Dammam, Madinah & AlUla airports",
    ],
    steps: [
      {
        title: "Share Flight Details",
        text: "Enter your flight number, arrival date, and city in the booking form.",
      },
      {
        title: "Vehicle & Chauffeur Confirmation",
        text: "Receive your chauffeur and vehicle details ahead of landing.",
      },
      {
        title: "Seamless Arrival",
        text: "Our team awaits you at arrivals for an effortless transfer.",
      },
    ],
  },
  chauffeur: {
    title: "Chauffeur Service",
    summary: "Comfort and privacy throughout your journeys.",
    details: [
      "Enjoy stress-free mobility with LUA's professional chauffeur-driven vehicles, tailored for executives, VIPs, and private family travel.",
      "Our uniformed chauffeurs are trained in hospitality etiquette and know every major city route so you can focus on business or relax in complete privacy.",
    ],
    includes: [
      "Uniformed, professionally trained chauffeurs",
      "Hourly, daily, or intercity bookings",
      "Complete discretion and privacy for executives & VIPs",
      "Flexible itinerary adjustments throughout the day",
    ],
    steps: [
      {
        title: "Select Vehicle & Duration",
        text: "Choose your preferred class and service duration.",
      },
      {
        title: "Coordinate Your Schedule",
        text: "We align pickup points and timings to the minute.",
      },
      {
        title: "Travel in Privacy",
        text: "Your chauffeur arrives on time for a smooth, effortless ride.",
      },
    ],
  },
  flexible: {
    title: "Short & Long-Term Rental",
    summary: "Flexible plans tailored to your needs.",
    details: [
      "LUA offers flexible daily, weekly, monthly, and long-term rental plans designed for both individuals and corporate accounts.",
      "Monthly and corporate plans feature preferential rates, comprehensive periodic maintenance, and immediate replacement vehicles.",
    ],
    includes: [
      "Transparent daily, weekly, and monthly packages",
      "Full scheduled maintenance and rapid replacement support",
      "Tailored contracts for corporations and government entities",
      "Easy contract extensions or vehicle class upgrades",
    ],
    steps: [
      {
        title: "Choose Rental Duration",
        text: "Pick daily, weekly, monthly, or annual fleet plans.",
      },
      {
        title: "Receive a Clear Quote",
        text: "All terms and benefits are stated upfront with zero hidden fees.",
      },
      {
        title: "Drive with Peace of Mind",
        text: "We handle maintenance, insurance, and support throughout.",
      },
    ],
  },
  delivery: {
    title: "Car Delivery",
    summary: "Delivered to your doorstep, wherever you are.",
    details: [
      "With LUA's doorstep delivery service, your chosen vehicle arrives clean, inspected, and ready right at your location.",
      "Whether at home, your hotel, office, or the airport, we deliver on schedule and can also collect the vehicle when your rental ends.",
    ],
    includes: [
      "Direct delivery to home, hotel, office, or airport",
      "Fast, streamlined handover at your location",
      "Option to return the vehicle at a different location or city",
      "Thorough inspection and sanitization before every delivery",
    ],
    steps: [
      {
        title: "Set Your Location",
        text: "Choose your city, address, and preferred handover time.",
      },
      {
        title: "Preparation & Inspection",
        text: "Your vehicle is thoroughly inspected, cleaned, and fueled.",
      },
      {
        title: "Effortless Handover",
        text: "Our representative delivers the keys and finalizes the contract in minutes.",
      },
    ],
  },
};

export const FAQ_GROUPS_EN: FaqGroup[] = [
  {
    id: "booking",
    title: "Booking & Required Documents",
    items: [
      {
        q: "What documents are required to rent a car from LUA?",
        a: "For Saudi citizens and residents: valid National ID or Iqama and a valid Saudi driving license. For visitors and tourists: passport, entry visa, and a valid international or recognized driving license.",
      },
      {
        q: "What is the minimum renter age?",
        a: "The minimum age is 21 for Comfort class, 23 for Business, SUV, and Minivan classes, and 25 for First Class vehicles (Mercedes S-Class and BMW 7 Series).",
      },
      {
        q: "How is my booking confirmed after submitting the form?",
        a: "You immediately receive a booking reference number, and our reservations team contacts you within minutes to confirm availability and coordinate handover or delivery.",
      },
      {
        q: "Can I modify or cancel my booking?",
        a: "Yes. You can modify or cancel free of charge at least 24 hours before the scheduled pickup time by contacting our team via WhatsApp or phone.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Pricing, Payments & Insurance",
    items: [
      {
        q: "What payment and installment methods are available?",
        a: "We support interest-free installments via Tabby and Tamara, as well as secure online payments through Tap Payments and Moyasar (Mada, Visa, Mastercard, and Apple Pay).",
      },
      {
        q: "What is the refundable security deposit policy?",
        a: "A refundable deposit between SAR 1,000 and SAR 3,000 applies depending on vehicle class. It is released automatically within 7–14 business days after vehicle return and inspection.",
      },
      {
        q: "What is the daily mileage allowance?",
        a: "Daily mileage ranges from 250 km for sedans to 300 km for SUVs and minivans, with unlimited mileage upgrades available on request.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Pickup, Delivery & Cities",
    items: [
      {
        q: "Which cities does LUA serve?",
        a: "We currently operate across 6 major Saudi cities: Riyadh, Jeddah, Dammam, Madinah, AlUla, and Makkah, including all international airports and major hotels.",
      },
      {
        q: "Can I pick up a car in one city and return it in another?",
        a: "Yes, intercity one-way rentals are available. Transfer fees depend on distance and vehicle class and are clearly disclosed before confirmation.",
      },
      {
        q: "Do you deliver cars to hotels or homes?",
        a: "Absolutely. We offer doorstep delivery and collection at your home, hotel, office, or airport at your preferred time.",
      },
    ],
  },
  {
    id: "chauffeur",
    title: "Chauffeur, Airport & Corporate",
    items: [
      {
        q: "Is chauffeur service available across the fleet?",
        a: "Yes, professional chauffeurs are available for First Class, Business Class, SUV, and Minivan categories for daily bookings or airport transfers.",
      },
      {
        q: "What happens if my flight is delayed?",
        a: "We track your flight in real time using your flight number and automatically adjust the chauffeur's waiting schedule at no extra stress.",
      },
      {
        q: "Do you offer tailored solutions for companies and government entities?",
        a: "Yes, our dedicated B2B and government team provides flexible fleet contracts, consolidated tax invoicing, event mobility, and a dedicated account manager.",
      },
    ],
  },
];

export const TERMS_SECTIONS_EN: LegalSection[] = [
  {
    id: "scope",
    title: "1. Scope & Eligibility",
    paragraphs: [
      "These Terms & Conditions govern the use of the LUA Car Rental website and car rental services within the Kingdom of Saudi Arabia. Submitting a booking request or signing a rental contract constitutes full acceptance of these terms.",
      "Renters must meet the minimum age requirement for the chosen vehicle class (21+ for Comfort, 23+ for Business/SUV/Minivan, 25+ for First Class) and present a valid driving license along with National ID, Iqama, or Passport.",
    ],
  },
  {
    id: "reservations",
    title: "2. Reservations, Modifications & Cancellation",
    paragraphs: [
      "Online submissions represent an initial reservation request and become confirmed once our team verifies availability and finalizes confirmation details.",
    ],
    list: [
      "Free modification or cancellation up to 24 hours before scheduled pickup.",
      "Cancellations within less than 24 hours may incur a one-day rental fee.",
      "No-shows without prior notice may be cancelled 3 hours after pickup time.",
    ],
  },
  {
    id: "pricing",
    title: "3. Pricing, Payments & Security Deposit",
    paragraphs: [
      "Rates are denominated in Saudi Riyals (SAR) and subject to 15% VAT in accordance with Saudi regulations. Payments are accepted via Tabby, Tamara, Tap Payments, and Moyasar (Mada, Visa, Mastercard, Apple Pay).",
    ],
    list: [
      "Daily rentals cover 24 hours from pickup with a 2-hour grace period.",
      "Refundable security deposits are released within 7–14 business days after safe vehicle return.",
    ],
  },
  {
    id: "usage",
    title: "4. Vehicle Usage & Responsibilities",
    list: [
      "Smoking inside the vehicle, racing, and off-road driving are strictly prohibited.",
      "The renter is responsible for all traffic fines and parking fees incurred during the rental.",
      "Cross-border travel outside Saudi Arabia is not permitted without prior written authorization.",
      "Vehicles must be returned with the same fuel level as provided at pickup.",
    ],
  },
  {
    id: "insurance",
    title: "5. Insurance & Accidents",
    paragraphs: [
      "All LUA vehicles carry valid insurance in compliance with Transport General Authority regulations. In the event of an accident, renters must notify Najm or Traffic Police immediately and obtain an official accident report.",
    ],
  },
  {
    id: "governing-law",
    title: "6. Governing Law",
    paragraphs: [
      "These terms are governed by the laws of the Kingdom of Saudi Arabia, with the competent courts of Riyadh holding jurisdiction over any dispute.",
    ],
  },
];

export const PRIVACY_SECTIONS_EN: LegalSection[] = [
  {
    id: "commitment",
    title: "1. Our Commitment to Your Privacy",
    paragraphs: [
      "LUA Car Rental respects your privacy and protects your personal data in compliance with the Saudi Personal Data Protection Law (PDPL) and its implementing regulations.",
    ],
  },
  {
    id: "data-collected",
    title: "2. Information We Collect",
    list: [
      "Contact & identity details: full name, mobile number, email address, and delivery address.",
      "Rental eligibility documents at handover: National ID, Iqama, or Passport and valid driving license.",
      "Booking details: city, pickup/return dates, selected vehicle, and optional services.",
    ],
  },
  {
    id: "data-use",
    title: "3. How We Use Your Data",
    list: [
      "Processing reservations, confirming availability, and coordinating deliveries or airport pickups.",
      "Issuing official rental contracts in compliance with Saudi regulatory platforms.",
      "Communicating booking updates and customer support.",
    ],
  },
  {
    id: "sharing",
    title: "4. Data Protection & Sharing",
    paragraphs: [
      "We never sell or rent your personal data. Data is shared only as legally required with regulatory authorities (such as the Transport General Authority) or insurance providers.",
    ],
  },
  {
    id: "rights",
    title: "5. Your Rights Under PDPL",
    list: [
      "Right to be informed of the legal basis and purpose of data collection.",
      "Right to access and obtain a copy of your personal data.",
      "Right to request correction, update, or deletion where legally applicable.",
    ],
  },
  {
    id: "contact",
    title: "6. Privacy Inquiries",
    paragraphs: [
      "For any privacy-related requests, please contact reservations@luacar.sa or reach out via our Contact page.",
    ],
  },
];
