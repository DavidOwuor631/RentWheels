
const candidates = [
    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1503376763036-066120622c74?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1583121274602-3e2820c698d9?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1605899435973-ca2d1a8861cf?auto=format&fit=crop&q=80&w=1000",
    "https://images.unsplash.com/photo-1628277613967-6bc3d47ce0d9?auto=format&fit=crop&q=80&w=1000", // The one that failed?
    "https://images.unsplash.com/photo-1633596637380-692ab1b54c86?auto=format&fit=crop&q=80&w=1000"  // Forester failed?
];

async function check() {
    for (const url of candidates) {
        try {
            const res = await fetch(url, { method: "HEAD" });
            console.log(`[${res.status}] ${url}`);
        } catch (e) {
            console.log(`[ERROR] ${url}`);
        }
    }
}

check();
