"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";

// Guard: Check if user is admin
async function checkAdmin() {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "ADMIN") {
        throw new Error("Unauthorized");
    }
}

export async function deleteCar(carId: string) {
    await checkAdmin();

    try {
        await prisma.car.delete({
            where: { id: carId }
        });
        revalidatePath("/admin");
        revalidatePath("/cars");
        return { success: true };
    } catch (error) {
        console.error("Delete failed:", error);
        return { success: false, error: "Failed to delete car" };
    }
}

export async function createCar(formData: FormData) {
    await checkAdmin();

    try {
        const make = formData.get("make") as string;
        const model = formData.get("model") as string;
        const year = parseInt(formData.get("year") as string);
        const pricePerDay = parseFloat(formData.get("pricePerDay") as string);
        const category = formData.get("category") as string;

        // Specs
        const transmission = formData.get("transmission") as string;
        const fuelType = formData.get("fuelType") as string;
        const seats = parseInt(formData.get("seats") as string);
        const exteriorColor = formData.get("exteriorColor") as string;

        // Location in Kenya
        const address = ((formData.get("address") as string) || "Nairobi, Kenya").trim();
        const rawLat = formData.get("latitude") as string | null;
        const rawLng = formData.get("longitude") as string | null;
        const latitude = rawLat && rawLat.trim() !== "" ? parseFloat(rawLat) : -1.2864;
        const longitude = rawLng && rawLng.trim() !== "" ? parseFloat(rawLng) : 36.8172;

        // Images (Comma separated URLs)
        const imageUrlsString = formData.get("images") as string;
        const images = imageUrlsString
            ? imageUrlsString.split(",").map(url => url.trim()).filter(url => url.length > 0)
            : [];

        // Use Unsplash default if empty
        if (images.length === 0) {
            images.push("https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80");
        }

        await prisma.car.create({
            data: {
                make,
                model,
                year,
                pricePerDay,
                category,
                transmission,
                fuelType,
                seats,
                exteriorColor,
                address,
                latitude: Number.isFinite(latitude) ? latitude : -1.2864,
                longitude: Number.isFinite(longitude) ? longitude : 36.8172,
                images: images as Prisma.InputJsonValue,
                availability: true,
                // Defaults for detailed specs to simplify form for now
                condition: "Used",
                bodyType: category, // Reuse category as body type guess
                horsepower: 200,
                torque: 200,
                engine: "2.0L Turbo",
                fuelEconomy: "12 km/l"
            }
        });

        revalidatePath("/admin");
        revalidatePath("/admin/placements");
        revalidatePath("/cars");
        return { success: true };
    } catch (error) {
        console.error("Create failed:", error);
        return { success: false, error: "Failed to create car" };
    }
}

export async function updateCar(carId: string, formData: FormData) {
    await checkAdmin();

    try {
        const make = formData.get("make") as string;
        const model = formData.get("model") as string;
        const year = parseInt(formData.get("year") as string);
        const pricePerDay = parseFloat(formData.get("pricePerDay") as string);
        const category = formData.get("category") as string;

        // Specs
        const transmission = formData.get("transmission") as string;
        const fuelType = formData.get("fuelType") as string;
        const seats = parseInt(formData.get("seats") as string);
        const exteriorColor = formData.get("exteriorColor") as string;

        // Location in Kenya
        const address = formData.get("address") as string | null;
        const rawLat = formData.get("latitude") as string | null;
        const rawLng = formData.get("longitude") as string | null;

        // Images logic
        const imageUrlsString = formData.get("images") as string;
        let images: string[] | undefined = undefined;

        if (imageUrlsString && imageUrlsString.trim().length > 0) {
            images = imageUrlsString.split(",").map(url => url.trim()).filter(url => url.length > 0);
        }

        const dataToUpdate: any = {
            make,
            model,
            year,
            pricePerDay,
            category,
            transmission,
            fuelType,
            seats,
            exteriorColor,
        };

        if (address && address.trim().length > 0) {
            dataToUpdate.address = address.trim();
        }
        if (rawLat && rawLat.trim() !== "" && Number.isFinite(parseFloat(rawLat))) {
            dataToUpdate.latitude = parseFloat(rawLat);
        }
        if (rawLng && rawLng.trim() !== "" && Number.isFinite(parseFloat(rawLng))) {
            dataToUpdate.longitude = parseFloat(rawLng);
        }

        if (images) {
            dataToUpdate.images = images;
        }

        await prisma.car.update({
            where: { id: carId },
            data: dataToUpdate
        });

        revalidatePath("/admin");
        revalidatePath("/admin/placements");
        revalidatePath("/cars");
        revalidatePath(`/cars/${carId}`);
        return { success: true };
    } catch (error) {
        console.error("Update failed:", error);
        return { success: false, error: "Failed to update car" };
    }
}
