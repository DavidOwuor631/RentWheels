
import * as fs from 'fs';

// Helper for random choice
function pick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

// Helper for random number
function rand(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generate random VIN
function generateVIN(): string {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    let vin = '';
    for (let i = 0; i < 17; i++) {
        vin += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return vin;
}

interface CarConfig {
    make: string;
    model: string;
    year: number;
    pricePerDay: number;
    category: string;
    transmission: string;
    fuelType: string;
    seats: number;
    // Base specs to guide generation
    baseHp?: number;
    baseTorque?: number;
    baseEngine?: string;
    bodyType?: string;
}

const targetCars: CarConfig[] = [
    // --- Existing Kenyan Favorites ---
    { make: 'Toyota', model: 'Land Cruiser Prado', year: 2023, pricePerDay: 15000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Diesel', seats: 7, baseHp: 201, baseTorque: 369, baseEngine: '2.8L Turbo Diesel', bodyType: 'SUV' },
    { make: 'Toyota', model: 'Vitz', year: 2018, pricePerDay: 3500, category: 'Economy', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 98, baseTorque: 92, baseEngine: '1.3L I4', bodyType: 'Hatchback' },
    { make: 'Subaru', model: 'Forester', year: 2020, pricePerDay: 8000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 182, baseTorque: 176, baseEngine: '2.5L Boxer-4', bodyType: 'SUV' },
    { make: 'Mazda', model: 'Demio', year: 2019, pricePerDay: 4000, category: 'Economy', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 100, baseTorque: 105, baseEngine: '1.5L I4', bodyType: 'Hatchback' },
    { make: 'Isuzu', model: 'D-Max', year: 2022, pricePerDay: 12000, category: 'Truck', transmission: 'Manual', fuelType: 'Diesel', seats: 5, baseHp: 161, baseTorque: 266, baseEngine: '1.9L Turbo Diesel', bodyType: 'Truck' },
    { make: 'Toyota', model: 'Premio', year: 2017, pricePerDay: 5000, category: 'Sedan', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 140, baseTorque: 130, baseEngine: '1.8L I4', bodyType: 'Sedan' },
    { make: 'Range Rover', model: 'Sport', year: 2022, pricePerDay: 35000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 395, baseTorque: 406, baseEngine: '3.0L I6 Mild-Hybrid', bodyType: 'SUV' },

    // --- Step One Automotive ---
    { make: 'Alfa Romeo', model: 'Giulia', year: 2023, pricePerDay: 18000, category: 'Luxury Sedan', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 280, baseTorque: 306, baseEngine: '2.0L Turbo I4', bodyType: 'Sedan' },
    { make: 'Dodge', model: 'Challenger', year: 2023, pricePerDay: 20000, category: 'Muscle', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 375, baseTorque: 410, baseEngine: '5.7L Hemi V8', bodyType: 'Coupe' },
    { make: 'Jeep', model: 'Wrangler Rubicon', year: 2024, pricePerDay: 16000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 285, baseTorque: 260, baseEngine: '3.6L V6', bodyType: 'SUV' },
    { make: 'Ram', model: '1500 Limited', year: 2024, pricePerDay: 19000, category: 'Truck', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 395, baseTorque: 410, baseEngine: '5.7L Hemi V8', bodyType: 'Truck' },
    { make: 'Cadillac', model: 'Escalade', year: 2024, pricePerDay: 40000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 7, baseHp: 420, baseTorque: 460, baseEngine: '6.2L V8', bodyType: 'SUV' },
    { make: 'Chrysler', model: 'Pacifica', year: 2023, pricePerDay: 12000, category: 'Minivan', transmission: 'Automatic', fuelType: 'Hybrid', seats: 7, baseHp: 260, baseTorque: 230, baseEngine: '3.6L V6 Plug-in Hybrid', bodyType: 'Minivan' },
    { make: 'Ford', model: 'Bronco', year: 2023, pricePerDay: 17000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 300, baseTorque: 325, baseEngine: '2.3L EcoBoost I4', bodyType: 'SUV' },

    // --- New Additions ---
    { make: 'Mercedes-Benz', model: 'C-Class', year: 2023, pricePerDay: 15000, category: 'Luxury Sedan', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 255, baseTorque: 295, baseEngine: '2.0L Turbo I4', bodyType: 'Sedan' },
    { make: 'BMW', model: 'X5', year: 2023, pricePerDay: 22000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Diesel', seats: 5, baseHp: 335, baseTorque: 331, baseEngine: '3.0L Turbo I6', bodyType: 'SUV' },
    { make: 'Audi', model: 'Q7', year: 2022, pricePerDay: 21000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 7, baseHp: 335, baseTorque: 369, baseEngine: '3.0L Turbo V6', bodyType: 'SUV' },
    { make: 'Volkswagen', model: 'Tiguan', year: 2021, pricePerDay: 9000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 184, baseTorque: 221, baseEngine: '2.0L Turbo I4', bodyType: 'SUV' },
    { make: 'Porsche', model: 'Cayenne', year: 2023, pricePerDay: 30000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 335, baseTorque: 332, baseEngine: '3.0L Turbo V6', bodyType: 'SUV' },

    { make: 'Honda', model: 'CR-V', year: 2020, pricePerDay: 8500, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 190, baseTorque: 179, baseEngine: '1.5L Turbo I4', bodyType: 'SUV' },
    { make: 'Nissan', model: 'X-Trail', year: 2019, pricePerDay: 7500, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 170, baseTorque: 175, baseEngine: '2.5L I4', bodyType: 'SUV' },
    { make: 'Mitsubishi', model: 'Outlander', year: 2020, pricePerDay: 8000, category: 'SUV', transmission: 'Automatic', fuelType: 'Hybrid', seats: 7, baseHp: 126, baseTorque: 147, baseEngine: '2.0L I4 PHEV', bodyType: 'SUV' },
    { make: 'Suzuki', model: 'Jimny', year: 2022, pricePerDay: 6000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 4, baseHp: 100, baseTorque: 96, baseEngine: '1.5L I4', bodyType: 'SUV' },
    { make: 'Lexus', model: 'RX 450h', year: 2021, pricePerDay: 14000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Hybrid', seats: 5, baseHp: 308, baseTorque: 247, baseEngine: '3.5L V6 Hybrid', bodyType: 'SUV' },

    { make: 'Ford', model: 'Mustang GT', year: 2022, pricePerDay: 18000, category: 'Muscle', transmission: 'Automatic', fuelType: 'Petrol', seats: 4, baseHp: 450, baseTorque: 410, baseEngine: '5.0L V8', bodyType: 'Coupe' },
    { make: 'Chevrolet', model: 'Camaro', year: 2023, pricePerDay: 17500, category: 'Muscle', transmission: 'Automatic', fuelType: 'Petrol', seats: 4, baseHp: 275, baseTorque: 295, baseEngine: '2.0L Turbo I4', bodyType: 'Coupe' },
    { make: 'Tesla', model: 'Model 3', year: 2023, pricePerDay: 16000, category: 'Electric', transmission: 'Automatic', fuelType: 'Electric', seats: 5, baseHp: 283, baseTorque: 307, baseEngine: 'Electric Motor', bodyType: 'Sedan' },
    { make: 'Jeep', model: 'Grand Cherokee', year: 2022, pricePerDay: 15000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 293, baseTorque: 260, baseEngine: '3.6L V6', bodyType: 'SUV' },

    { make: 'Hyundai', model: 'Tucson', year: 2022, pricePerDay: 8000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 187, baseTorque: 178, baseEngine: '2.5L I4', bodyType: 'SUV' },
    { make: 'Kia', model: 'Sportage', year: 2023, pricePerDay: 8500, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 187, baseTorque: 178, baseEngine: '2.5L I4', bodyType: 'SUV' },

    { make: 'Land Rover', model: 'Defender', year: 2023, pricePerDay: 25000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Diesel', seats: 5, baseHp: 296, baseTorque: 479, baseEngine: '3.0L I6 Diesel', bodyType: 'SUV' },
    { make: 'Volvo', model: 'XC90', year: 2022, pricePerDay: 18000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Hybrid', seats: 7, baseHp: 400, baseTorque: 472, baseEngine: '2.0L Turbo/Supercharged I4 PHEV', bodyType: 'SUV' },
    { make: 'Toyota', model: 'Rav4', year: 2021, pricePerDay: 9000, category: 'SUV', transmission: 'Automatic', fuelType: 'Hybrid', seats: 5, baseHp: 219, baseTorque: 163, baseEngine: '2.5L I4 Hybrid', bodyType: 'SUV' },
    { make: 'Honda', model: 'Civic', year: 2022, pricePerDay: 6000, category: 'Sedan', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 158, baseTorque: 138, baseEngine: '2.0L I4', bodyType: 'Sedan' },
    { make: 'Mazda', model: 'CX-5', year: 2021, pricePerDay: 8500, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 187, baseTorque: 186, baseEngine: '2.5L I4', bodyType: 'SUV' },
    { make: 'Subaru', model: 'Outback', year: 2021, pricePerDay: 9000, category: 'SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 182, baseTorque: 176, baseEngine: '2.5L Boxer-4', bodyType: 'Station Wagon' },
    { make: 'Nissan', model: 'Patrol', year: 2020, pricePerDay: 20000, category: 'Luxury SUV', transmission: 'Automatic', fuelType: 'Petrol', seats: 7, baseHp: 400, baseTorque: 413, baseEngine: '5.6L V8', bodyType: 'SUV' },
    { make: 'Audi', model: 'A4', year: 2021, pricePerDay: 11000, category: 'Sedan', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 201, baseTorque: 236, baseEngine: '2.0L Turbo I4', bodyType: 'Sedan' },
    { make: 'BMW', model: '3 Series', year: 2022, pricePerDay: 12000, category: 'Sedan', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 255, baseTorque: 294, baseEngine: '2.0L Turbo I4', bodyType: 'Sedan' },
    { make: 'Mercedes-Benz', model: 'E-Class', year: 2021, pricePerDay: 16000, category: 'Luxury Sedan', transmission: 'Automatic', fuelType: 'Petrol', seats: 5, baseHp: 255, baseTorque: 273, baseEngine: '2.0L Turbo I4', bodyType: 'Sedan' }
];

async function getUnsplashImage(query: string): Promise<string> {
    const url = `https://unsplash.com/s/photos/${encodeURIComponent(query)}`;
    try {
        const res = await fetch(url);
        const html = await res.text();
        const regex = /https:\/\/images\.unsplash\.com\/photo-([a-zA-Z0-9-]+)\?/;
        const match = html.match(regex);
        if (match) {
            return `https://images.unsplash.com/photo-${match[1]}?auto=format&fit=crop&q=80&w=1000`;
        }
        return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000'; // Fallback
    } catch (error) {
        console.error("Error fetching for", query, error);
        return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000';
    }
}

// Placeholder for enrichCarData - if it's meant to add more properties,
// it should be implemented here. For now, it just returns the car config.
function enrichCarData(carConfig: CarConfig): CarConfig {
    // Add any additional properties or modify existing ones here if needed
    return { ...carConfig };
}

async function generateSeed() {
    console.log("Generating seed data for", targetCars.length, "cars...");

    const carsWithImages = [];

    for (const carConfig of targetCars) {
        // properties used for generation but not for prisma
        // The destructuring here creates `baseCar` which excludes these fields,
        // but `carConfig` itself still contains them.
        const { baseHp, baseTorque, baseEngine, bodyType: _bt, ...baseCar } = carConfig;

        const car = enrichCarData(carConfig);

        // We need to make sure 'car' object doesn't have the base* props either
        // enrichCarData spreads carConfig, so it includes them.
        // Let's sanitize the final object to be sure.
        const {
            baseHp: _1, baseTorque: _2, baseEngine: _3, bodyType: _4,
            ...sanitizedCar
        } = car;

        const query = `${sanitizedCar.make} ${sanitizedCar.model} car`;
        console.log(`Fetching image for ${query}...`);

        const mainImage = await getUnsplashImage(query);
        const sideImage = await getUnsplashImage(`${sanitizedCar.make} ${sanitizedCar.model} side view`);
        const interiorImage = await getUnsplashImage(`${sanitizedCar.make} ${sanitizedCar.model} interior`);

        const images = [mainImage];
        if (sideImage !== mainImage) images.push(sideImage);
        if (interiorImage !== mainImage && interiorImage !== sideImage) images.push(interiorImage);

        carsWithImages.push({
            ...sanitizedCar,
            images: images
        });

        // Politeness delay
        await new Promise(resolve => setTimeout(resolve, 800));
    }

    const fileContent = `
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Start seeding ...')

    // Clear existing cars
    await prisma.review.deleteMany({})
    await prisma.rental.deleteMany({})
    await prisma.car.deleteMany({})

    const cars = ${JSON.stringify(carsWithImages, null, 4)}

    for (const car of cars) {
        const createdCar = await prisma.car.create({
            data: car,
        })
        console.log(\`Created car: \${createdCar.make} \${createdCar.model}\`)
    }

    console.log('Seeding finished.')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
`;

    // Only writing to a temp file for safety first
    fs.writeFileSync('prisma/seed.ts', fileContent);
    console.log("prisma/seed.ts updated!");
}

generateSeed();
