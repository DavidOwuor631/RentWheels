
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Start seeding ...')

    // Clear existing cars
    await prisma.review.deleteMany({})
    await prisma.rental.deleteMany({})
    await prisma.car.deleteMany({})

    const cars = [
    {
        "make": "Toyota",
        "model": "Land Cruiser Prado",
        "year": 2023,
        "pricePerDay": 15000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Diesel",
        "seats": 7,
        "images": [
            "https://images.unsplash.com/photo-1668171938674-abc34c21fd7d?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1648197323414-4255ea82d86b?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Toyota",
        "model": "Vitz",
        "year": 2018,
        "pricePerDay": 3500,
        "category": "Economy",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1648197323414-4255ea82d86b?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Subaru",
        "model": "Forester",
        "year": 2020,
        "pricePerDay": 8000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1669569160307-ba77c27641a2?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Mazda",
        "model": "Demio",
        "year": 2019,
        "pricePerDay": 4000,
        "category": "Economy",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1679157756341-288580b10759?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769251297393-8178b5988b08?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Isuzu",
        "model": "D-Max",
        "year": 2022,
        "pricePerDay": 12000,
        "category": "Truck",
        "transmission": "Manual",
        "fuelType": "Diesel",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Toyota",
        "model": "Premio",
        "year": 2017,
        "pricePerDay": 5000,
        "category": "Sedan",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1621846970446-5ca1afc09cc8?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1648197323414-4255ea82d86b?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Range Rover",
        "model": "Sport",
        "year": 2022,
        "pricePerDay": 35000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1679506640597-1829760d011b?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1633080413446-b0c3af5f7c3d?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Alfa Romeo",
        "model": "Giulia",
        "year": 2023,
        "pricePerDay": 18000,
        "category": "Luxury Sedan",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1666612505667-decdcb294205?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1676654974443-6d5681b67e59?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Dodge",
        "model": "Challenger",
        "year": 2023,
        "pricePerDay": 20000,
        "category": "Muscle",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1638709939966-9b590f611e45?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1726474720609-15bd7f9b0e44?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Jeep",
        "model": "Wrangler Rubicon",
        "year": 2024,
        "pricePerDay": 16000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1654960523396-a4ae4315446c?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1636364910560-583ea1f19826?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Ram",
        "model": "1500 Limited",
        "year": 2024,
        "pricePerDay": 19000,
        "category": "Truck",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1766944837666-2b4a1d929d1c?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Cadillac",
        "model": "Escalade",
        "year": 2024,
        "pricePerDay": 40000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 7,
        "images": [
            "https://images.unsplash.com/photo-1683778547065-d85e27b7b2ac?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769251297393-8178b5988b08?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1768024175229-f7258b883544?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Chrysler",
        "model": "Pacifica",
        "year": 2023,
        "pricePerDay": 12000,
        "category": "Minivan",
        "transmission": "Automatic",
        "fuelType": "Hybrid",
        "seats": 7,
        "images": [
            "https://images.unsplash.com/photo-1623371857133-6d5552bbdc13?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1623372090464-c9481c05dd71?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Ford",
        "model": "Bronco",
        "year": 2023,
        "pricePerDay": 17000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1641586283641-ddfaf0d8b90f?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1763149388967-fb7dbdec26c4?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1620831011256-dd5adf4c874e?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Mercedes-Benz",
        "model": "C-Class",
        "year": 2023,
        "pricePerDay": 15000,
        "category": "Luxury Sedan",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1687402346435-9ad65d1f87f9?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1664626692098-2e35eb4aa7ca?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "BMW",
        "model": "X5",
        "year": 2023,
        "pricePerDay": 22000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Diesel",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1635990215182-77429c1ca453?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1621339394931-4639d282eebc?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Audi",
        "model": "Q7",
        "year": 2022,
        "pricePerDay": 21000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 7,
        "images": [
            "https://images.unsplash.com/photo-1564343003979-e531807e5b6e?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1761973298152-cc2f2f488582?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1662641220355-7fb77c16f733?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Volkswagen",
        "model": "Tiguan",
        "year": 2021,
        "pricePerDay": 9000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1653310561412-ffee1fa56d88?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1758228674135-ccb8865f1b02?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1758228664396-9010f6657f41?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Porsche",
        "model": "Cayenne",
        "year": 2023,
        "pricePerDay": 30000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1678868250189-22259d033fe1?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1678106955993-73917eefd767?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Honda",
        "model": "CR-V",
        "year": 2020,
        "pricePerDay": 8500,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1720236177685-b62ffa6377aa?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Nissan",
        "model": "X-Trail",
        "year": 2019,
        "pricePerDay": 7500,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1593912123154-f4c8072e9a02?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769436343319-75166fa2762a?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Mitsubishi",
        "model": "Outlander",
        "year": 2020,
        "pricePerDay": 8000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Hybrid",
        "seats": 7,
        "images": [
            "https://images.unsplash.com/photo-1739569383701-0f19d628fb0a?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1581008685504-7a71a2857ce3?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Suzuki",
        "model": "Jimny",
        "year": 2022,
        "pricePerDay": 6000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 4,
        "images": [
            "https://images.unsplash.com/photo-1703884651030-e7917d8c2386?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1624464823964-7c73be20106a?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Lexus",
        "model": "RX 450h",
        "year": 2021,
        "pricePerDay": 14000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Hybrid",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1635104238710-c065503938bd?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1661993745460-c16e6a83b718?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Ford",
        "model": "Mustang GT",
        "year": 2022,
        "pricePerDay": 18000,
        "category": "Muscle",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 4,
        "images": [
            "https://images.unsplash.com/photo-1626286563192-d5520cca4578?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1592800638244-08f97d1e8a1c?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1717080133000-cac582095a86?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Chevrolet",
        "model": "Camaro",
        "year": 2023,
        "pricePerDay": 17500,
        "category": "Muscle",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 4,
        "images": [
            "https://images.unsplash.com/photo-1547223783-3ac2a4b5381d?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1537147856533-96b8066acc56?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Tesla",
        "model": "Model 3",
        "year": 2023,
        "pricePerDay": 16000,
        "category": "Electric",
        "transmission": "Automatic",
        "fuelType": "Electric",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1696448415568-c46ad1412839?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1669625301775-1a3bbde4a9af?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1700411882096-3cbcef4eab42?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Jeep",
        "model": "Grand Cherokee",
        "year": 2022,
        "pricePerDay": 15000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1720050246853-ce4d80710bcf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Hyundai",
        "model": "Tucson",
        "year": 2022,
        "pricePerDay": 8000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1704940225548-1420f7fed72f?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769251297393-8178b5988b08?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1713265774020-ab67ceef2d51?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Kia",
        "model": "Sportage",
        "year": 2023,
        "pricePerDay": 8500,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1738805569031-79d99addcecc?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769251297393-8178b5988b08?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Land Rover",
        "model": "Defender",
        "year": 2023,
        "pricePerDay": 25000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Diesel",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1573059225211-f117530e63b8?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769251297393-8178b5988b08?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1664729723222-53ecc182ea3a?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Volvo",
        "model": "XC90",
        "year": 2022,
        "pricePerDay": 18000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Hybrid",
        "seats": 7,
        "images": [
            "https://images.unsplash.com/photo-1670362924274-b1636003dddd?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1665682603248-5101564253bc?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Toyota",
        "model": "Rav4",
        "year": 2021,
        "pricePerDay": 9000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Hybrid",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1597799980291-19f88b1cf1c1?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1648197323414-4255ea82d86b?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Honda",
        "model": "Civic",
        "year": 2022,
        "pricePerDay": 6000,
        "category": "Sedan",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1686074449582-6374eaebacf3?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1661218450456-7cebb99f3ece?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Mazda",
        "model": "CX-5",
        "year": 2021,
        "pricePerDay": 8500,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1713924787703-ed674cef7807?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1679157756341-288580b10759?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Subaru",
        "model": "Outback",
        "year": 2021,
        "pricePerDay": 9000,
        "category": "SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1594097361898-51ef32ff859d?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769251297393-8178b5988b08?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Nissan",
        "model": "Patrol",
        "year": 2020,
        "pricePerDay": 20000,
        "category": "Luxury SUV",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 7,
        "images": [
            "https://images.unsplash.com/photo-1642078995682-9bf815ec79f8?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769538012116-b26a4cecbcf7?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1601283935530-b8c34071ff81?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Audi",
        "model": "A4",
        "year": 2021,
        "pricePerDay": 11000,
        "category": "Sedan",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1670686189004-3f824f40027e?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1761973298152-cc2f2f488582?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1652509059638-1784b02c40b4?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "BMW",
        "model": "3 Series",
        "year": 2022,
        "pricePerDay": 12000,
        "category": "Sedan",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1572539794053-0d415ca6f010?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1734554209815-2d0d1a3c9276?auto=format&fit=crop&q=80&w=1000"
        ]
    },
    {
        "make": "Mercedes-Benz",
        "model": "E-Class",
        "year": 2021,
        "pricePerDay": 16000,
        "category": "Luxury Sedan",
        "transmission": "Automatic",
        "fuelType": "Petrol",
        "seats": 5,
        "images": [
            "https://images.unsplash.com/photo-1728236436940-10b097998033?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1769251297393-8178b5988b08?auto=format&fit=crop&q=80&w=1000",
            "https://images.unsplash.com/photo-1664613448381-01376c3df6cf?auto=format&fit=crop&q=80&w=1000"
        ]
    }
]

    const kenyaLocations = [
        { address: "Jomo Kenyatta International Airport, Nairobi, Kenya", latitude: -1.3192, longitude: 36.9278 },
        { address: "Westlands, Nairobi, Kenya", latitude: -1.2673, longitude: 36.8111 },
        { address: "Nairobi CBD, Kenya", latitude: -1.2864, longitude: 36.8172 },
        { address: "Karen, Nairobi, Kenya", latitude: -1.3197, longitude: 36.7126 },
        { address: "Nyali, Mombasa, Kenya", latitude: -4.0435, longitude: 39.6682 },
        { address: "Diani Beach, Kwale, Kenya", latitude: -4.2798, longitude: 39.5947 },
        { address: "Kisumu, Kenya", latitude: -0.0917, longitude: 34.768 },
        { address: "Nakuru, Kenya", latitude: -0.3031, longitude: 36.08 },
        { address: "Naivasha, Kenya", latitude: -0.7172, longitude: 36.431 },
        { address: "Eldoret, Kenya", latitude: 0.5143, longitude: 35.2698 },
        { address: "Nanyuki, Laikipia, Kenya", latitude: 0.0167, longitude: 37.0728 },
        { address: "Malindi, Kilifi, Kenya", latitude: -3.2192, longitude: 40.1169 },
    ];

    for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        const loc = kenyaLocations[i % kenyaLocations.length];
        const createdCar = await prisma.car.create({
            data: {
                ...car,
                address: loc.address,
                latitude: loc.latitude,
                longitude: loc.longitude,
            },
        })
        console.log(`Created car: ${createdCar.make} ${createdCar.model} (${loc.address})`)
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
