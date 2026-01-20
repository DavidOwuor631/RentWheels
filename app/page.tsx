import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 bg-primary text-primary-foreground min-h-[600px]">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6">
          Drive the Extraordinary.
        </h1>
        <p className="text-xl md:text-2xl text-primary-foreground/80 max-w-2xl mb-8">
          Premium car rentals for those who appreciate the journey as much as the destination.
        </p>
        <div className="flex gap-4">
          <Link href="/cars">
            <Button size="lg" variant="secondary" className="px-8 text-lg h-12">
              Browse Fleet
            </Button>
          </Link>
          <Link href="/signup">
            <Button size="lg" variant="outline" className="px-8 text-lg h-12 bg-transparent text-primary-foreground border-primary-foreground hover:bg-primary-foreground hover:text-primary">
              Join Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 grid md:grid-cols-3 gap-12 text-center">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto text-xl font-bold">1</div>
            <h3 className="text-xl font-bold">Choose Your Ride</h3>
            <p className="text-muted-foreground">Select from our curated collection of premium vehicles.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto text-xl font-bold">2</div>
            <h3 className="text-xl font-bold">Book Instantly</h3>
            <p className="text-muted-foreground">Seamless digital booking process with instant confirmation.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto text-xl font-bold">3</div>
            <h3 className="text-xl font-bold">Drive Away</h3>
            <p className="text-muted-foreground">Pick up your car or have it delivered to your door.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
