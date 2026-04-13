import { ShieldCheck, ArrowRight, MapPin, Bell } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="px-6 py-4 flex items-center justify-between bg-primary text-primary-foreground">
        <div className="flex items-center gap-2 font-bold text-xl">
          <ShieldCheck className="h-6 w-6 text-accent" />
          <span>SecurityRide</span>
        </div>
        <nav className="flex items-center gap-4">
          <Button variant="ghost" className="text-primary-foreground hover:text-accent hover:bg-primary/90" asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90" asChild>
            <Link href="/login">School Bus Portal</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1 flex flex-col">
        <section className="py-24 px-6 md:px-12 lg:px-24 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="max-w-4xl mx-auto space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent font-medium text-sm">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Real-time Safety Network
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              Safety on every <span className="text-accent">journey.</span>
            </h1>
            <p className="text-lg md:text-2xl text-primary-foreground/80 max-w-2xl">
              This system is designed to use passenger mobile GPS data for real-time tracking in low-infrastructure cities.
            </p>
            <div className="pt-6">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 h-14" asChild>
                <Link href="/login">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-1/4 translate-y-1/4">
            <ShieldCheck className="w-[800px] h-[800px]" />
          </div>
        </section>

        <section className="py-24 px-6 md:px-12 lg:px-24 bg-card">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">Real-time GPS</h3>
              <p className="text-muted-foreground">Track buses accurately using mobile GPS data, requiring zero custom hardware installation.</p>
            </div>
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">Verified Pickups</h3>
              <p className="text-muted-foreground">Digital confirmation when students board and disembark, ensuring accountability at every stop.</p>
            </div>
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                <Bell className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">Instant Alerts</h3>
              <p className="text-muted-foreground">Parents receive immediate notifications about their child's status and bus location.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 px-6 bg-muted text-center text-muted-foreground text-sm border-t">
        <p>&copy; {new Date().getFullYear()} SecurityRide. All rights reserved.</p>
      </footer>
    </div>
  );
}
