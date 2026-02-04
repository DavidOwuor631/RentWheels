
async function getUnsplashImage(query: string) {
    const url = `https://unsplash.com/s/photos/${encodeURIComponent(query)}`;
    try {
        const res = await fetch(url);
        const html = await res.text();

        // Look for the first photo- ID pattern
        // Typically links look like /photos/id-string
        // or regex for image URLs in the source
        // simpler: look for "https://images.unsplash.com/photo-"

        const regex = /https:\/\/images\.unsplash\.com\/photo-([a-zA-Z0-9-]+)\?/;
        const match = html.match(regex);

        if (match) {
            return `https://images.unsplash.com/photo-${match[1]}?auto=format&fit=crop&q=80&w=1000`;
        }
        return null;
    } catch (error) {
        console.error("Error fetching for", query, error);
        return null;
    }
}

async function main() {
    console.log("Testing search for 'Porsche 911'...");
    const url = await getUnsplashImage("Porsche 911");
    console.log("Result:", url);
}

main();
