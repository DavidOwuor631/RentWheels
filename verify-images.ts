import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const cars = await prisma.car.findMany()
    console.log(`Found ${cars.length} cars.`)

    for (const car of cars) {
        let images: string[] = []
        if (Array.isArray(car.images)) {
            images = car.images as string[]
        } else if (typeof car.images === 'string') {
            try {
                images = JSON.parse(car.images)
            } catch (e) {
                console.log(`Error parsing JSON for ${car.make} ${car.model}:`, e)
            }
        }

        const imageUrl = images[0]

        // Check if valid URL
        let status = "MISSING"
        if (imageUrl) {
            try {
                const res = await fetch(imageUrl, { method: 'HEAD' })
                status = res.status === 200 ? "OK" : `FAIL (${res.status})`
            } catch (e) {
                status = "ERROR"
            }
        }

        console.log(`[${status}] ${car.make} ${car.model}: ${imageUrl || 'No Image'}`)
    }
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
