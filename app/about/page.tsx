import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "About Us - RentWheels",
    description: "Learn more about our premium car rental service",
};

export default function AboutPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-4xl">
            <h1 className="text-4xl font-bold mb-8 text-center">About RentWheels</h1>

            <div className="space-y-8 text-lg text-muted-foreground">
                <p>
                    Welcome to <span className="font-semibold text-foreground">RentWheels</span>, where the journey matters just as much as the destination.
                    Founded in 2024, we set out to redefine the car rental experience by offering a curated selection of
                    premium vehicles for drivers who demand excellence.
                </p>

                <div className="grid md:grid-cols-2 gap-8 my-12">
                    <div className="bg-secondary/50 p-8 rounded-xl border border-border">
                        <h3 className="text-xl font-bold text-foreground mb-4">Our Mission</h3>
                        <p>
                            To provide seamless access to the world's finest engineering, ensuring every trip is an unforgettable experience.
                        </p>
                    </div>
                    <div className="bg-secondary/50 p-8 rounded-xl border border-border">
                        <h3 className="text-xl font-bold text-foreground mb-4">Our Vision</h3>
                        <p>
                            A world where luxury mobility is instant, transparent, and sustainable.
                        </p>
                    </div>
                </div>

                <p>
                    Whether you need a sleek sedan for a business trip, a spacious SUV for a family vacation,
                    or a high-performance sports car for a weekend getaway, our fleet is meticulously maintained
                    and ready for the road.
                </p>
            </div>
        </div>
    );
}
