
import { prisma } from "@/lib/prisma";

export async function getRecommendations(userId: string) {
    // 1. Fetch User History
    const userHistory = await prisma.rental.findMany({
        where: { userId },
        include: { car: true },
        take: 5,
        orderBy: { createdAt: "desc" }
    });

    // 2. Fetch Available Inventory
    const availableCars = await prisma.car.findMany({
        where: { availability: true },
        // Select all fields to match CarCard props
    });

    if (userHistory.length === 0) {
        // New user? Return popular or random cars
        return availableCars.slice(0, 3);
    }

    const historyText = userHistory.map(r => `${r.car.make} ${r.car.model} (${r.car.category})`).join(", ");
    const inventoryText = JSON.stringify(availableCars);

    // 3. Try Local AI
    try {
        const prompt = `
      You are a car rental recommendation assistant.
      User History: ${historyText}
      Available Inventory: ${inventoryText}
      
      Task: Recommend 3 cars from the inventory that the user might like based on their history.
      Return ONLY a JSON array of the 3 Car IDs. Example: ["id1", "id2", "id3"].
      Do not include any explanation or markdown.
    `;

        // Attempt to hit Ollama (default port)
        // Using "mistral" or "llama3" or "gemma" - generic "model" might need to be configured
        // For safety, we try a few common model names or expect user to have a default
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

        const res = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "llama3", // Common default, user can change
                prompt: prompt,
                stream: false,
                format: "json"
            }),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (res.ok) {
            const data = await res.json();
            let jsonStr = data.response;
            // Clean up markdown if present
            jsonStr = jsonStr.replace(/```json/g, "").replace(/```/g, "").trim();
            const recommendedIds = JSON.parse(jsonStr);

            if (Array.isArray(recommendedIds)) {
                const recommendations = await prisma.car.findMany({
                    where: { id: { in: recommendedIds } }
                });
                if (recommendations.length > 0) return recommendations;
            }
        }
    } catch (error) {
        console.log("Local AI failed or offline, falling back to simple logic.");
    }

    // 4. Fallback Logic (Category Matching)
    const lastCategory = userHistory[0].car.category;
    const recommendations = await prisma.car.findMany({
        where: {
            category: lastCategory,
            id: { notIn: userHistory.map(r => r.carId) }, // Don't recommend what they just rented
            availability: true
        },
        take: 3
    });

    // If still not enough, just fill with any
    if (recommendations.length < 3) {
        const more = await prisma.car.findMany({
            where: {
                id: { notIn: [...userHistory.map(r => r.carId), ...recommendations.map(r => r.id)] },
                availability: true
            },
            take: 3 - recommendations.length
        });
        return [...recommendations, ...more];
    }

    return recommendations;
}
