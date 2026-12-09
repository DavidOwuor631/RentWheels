export interface KenyaHub {
    id: string;
    name: string;
    county: string;
    latitude: number;
    longitude: number;
    address: string;
    demandDrivers: string;
    topCategories: string[];
    baselineDemandScore: number;
    avgDailyRateKes: number;
}

export const KENYA_CENTER: [number, number] = [-0.0236, 37.9062];

export const KENYA_BOUNDS = {
    minLat: -4.9,
    maxLat: 5.5,
    minLng: 33.8,
    maxLng: 41.9,
};

export const KENYA_HUBS: KenyaHub[] = [
    {
        id: "nairobi-jkia",
        name: "JKIA & Mombasa Road Corridor",
        county: "Nairobi",
        latitude: -1.3192,
        longitude: 36.9278,
        address: "Jomo Kenyatta International Airport, Nairobi, Kenya",
        demandDrivers: "International & domestic arrivals, corporate travelers, safari pickups",
        topCategories: ["SUV", "Luxury SUV", "Sedan"],
        baselineDemandScore: 95,
        avgDailyRateKes: 11500,
    },
    {
        id: "nairobi-westlands",
        name: "Westlands & Gigiri Business Hub",
        county: "Nairobi",
        latitude: -1.2673,
        longitude: 36.8111,
        address: "Westlands, Nairobi, Kenya",
        demandDrivers: "UN/diplomatic offices, tech & corporate rentals, executive travel",
        topCategories: ["Luxury Sedan", "Luxury SUV", "Sedan", "Economy"],
        baselineDemandScore: 91,
        avgDailyRateKes: 10500,
    },
    {
        id: "nairobi-cbd",
        name: "Nairobi CBD & Upper Hill",
        county: "Nairobi",
        latitude: -1.2864,
        longitude: 36.8172,
        address: "Nairobi CBD, Kenya",
        demandDrivers: "Daily business commuters, short-term city errands, government offices",
        topCategories: ["Economy", "Sedan", "SUV"],
        baselineDemandScore: 86,
        avgDailyRateKes: 6000,
    },
    {
        id: "nairobi-karen",
        name: "Karen & Wilson Airport",
        county: "Nairobi",
        latitude: -1.3197,
        longitude: 36.7126,
        address: "Karen, Nairobi, Kenya",
        demandDrivers: "Domestic safari flights (Wilson), upscale residential & leisure demand",
        topCategories: ["Luxury SUV", "SUV", "Luxury Sedan"],
        baselineDemandScore: 82,
        avgDailyRateKes: 13500,
    },
    {
        id: "mombasa-nyali",
        name: "Mombasa & Moi International Airport",
        county: "Mombasa",
        latitude: -4.0435,
        longitude: 39.6682,
        address: "Nyali / Moi International Airport, Mombasa, Kenya",
        demandDrivers: "Coastal tourism, SGR Terminus transfers, port & logistics executives",
        topCategories: ["SUV", "Economy", "Sedan"],
        baselineDemandScore: 89,
        avgDailyRateKes: 8500,
    },
    {
        id: "diani-ukunda",
        name: "Diani Beach & Ukunda Airstrip",
        county: "Kwale",
        latitude: -4.2798,
        longitude: 39.5947,
        address: "Diani Beach, Kwale, Kenya",
        demandDrivers: "Resort holidaymakers, international beach tourists, coastal excursions",
        topCategories: ["SUV", "Economy", "Luxury SUV"],
        baselineDemandScore: 84,
        avgDailyRateKes: 9000,
    },
    {
        id: "kisumu-city",
        name: "Kisumu CBD & International Airport",
        county: "Kisumu",
        latitude: -0.0917,
        longitude: 34.768,
        address: "Kisumu, Kenya",
        demandDrivers: "Western Kenya business hub, NGO/county travel, Lake Victoria tourism",
        topCategories: ["SUV", "Sedan", "Economy", "Truck"],
        baselineDemandScore: 79,
        avgDailyRateKes: 7500,
    },
    {
        id: "nakuru-city",
        name: "Nakuru & Lake Nakuru Gateway",
        county: "Nakuru",
        latitude: -0.3031,
        longitude: 36.08,
        address: "Nakuru, Kenya",
        demandDrivers: "Rift Valley commercial center, park tourism, upcountry transit",
        topCategories: ["SUV", "Truck", "Sedan"],
        baselineDemandScore: 77,
        avgDailyRateKes: 7000,
    },
    {
        id: "naivasha-town",
        name: "Naivasha & Hell's Gate Leisure Belt",
        county: "Nakuru",
        latitude: -0.7172,
        longitude: 36.431,
        address: "Naivasha, Kenya",
        demandDrivers: "Weekend getaways, conferences/retreats, flower farms, motorsport events",
        topCategories: ["SUV", "Luxury SUV", "Sedan"],
        baselineDemandScore: 81,
        avgDailyRateKes: 9500,
    },
    {
        id: "eldoret-town",
        name: "Eldoret & North Rift Hub",
        county: "Uasin Gishu",
        latitude: 0.5143,
        longitude: 35.2698,
        address: "Eldoret, Kenya",
        demandDrivers: "Eldoret Airport, agribusiness, university & regional travel",
        topCategories: ["Truck", "SUV", "Sedan"],
        baselineDemandScore: 74,
        avgDailyRateKes: 7000,
    },
    {
        id: "nanyuki-laikipia",
        name: "Nanyuki & Mount Kenya Safari Hub",
        county: "Laikipia",
        latitude: 0.0167,
        longitude: 37.0728,
        address: "Nanyuki, Laikipia, Kenya",
        demandDrivers: "Ol Pejeta / Laikipia safaris, eco-tourism, British Army & conservancy visitors",
        topCategories: ["Luxury SUV", "SUV", "Truck"],
        baselineDemandScore: 80,
        avgDailyRateKes: 12500,
    },
    {
        id: "malindi-watamu",
        name: "Malindi & Watamu Coast",
        county: "Kilifi",
        latitude: -3.2192,
        longitude: 40.1169,
        address: "Malindi, Kilifi, Kenya",
        demandDrivers: "Seasonal European tourism, coastal resorts, Malindi Airport flights",
        topCategories: ["SUV", "Economy", "Sedan"],
        baselineDemandScore: 73,
        avgDailyRateKes: 8000,
    },
];

export function isWithinKenya(lat: number, lng: number): boolean {
    return (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= KENYA_BOUNDS.minLat &&
        lat <= KENYA_BOUNDS.maxLat &&
        lng >= KENYA_BOUNDS.minLng &&
        lng <= KENYA_BOUNDS.maxLng
    );
}

export function findNearestHub(lat: number, lng: number): KenyaHub {
    let closest = KENYA_HUBS[0];
    let bestDist = Infinity;

    for (const hub of KENYA_HUBS) {
        const dLat = hub.latitude - lat;
        const dLng = hub.longitude - lng;
        const dist = dLat * dLat + dLng * dLng;
        if (dist < bestDist) {
            bestDist = dist;
            closest = hub;
        }
    }

    return closest;
}
