import { useMemo, useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowRight, Bell, Building2, Bus, CalendarDays, ClipboardCheck, Clock, Contact, Gauge, KeyRound, LocateFixed, MapPin, Navigation, Phone, Route as RouteIcon, School, Search, ShieldCheck, UserCheck } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminBuses from "@/pages/admin/buses";
import AdminStudents from "@/pages/admin/students";
import AdminBusDetail from "@/pages/admin/bus-detail";
import ParentDashboard from "@/pages/parent/dashboard";
import ParentChildDetail from "@/pages/parent/child-detail";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

type Stop = {
  name: string;
  time: string;
  coordinates: [number, number];
};

type PublicBus = {
  id: string;
  busNumber: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  duration: string;
  fare: string;
  status: string;
  stops: Stop[];
};

const buses: PublicBus[] = [
  {
    id: "city-101",
    busNumber: "CITY-101",
    from: "Green Park",
    to: "Connaught Place",
    departure: "08:15 AM",
    arrival: "09:05 AM",
    duration: "50 min",
    fare: "₹25",
    status: "Running",
    stops: [
      { name: "Green Park", time: "08:15 AM", coordinates: [28.5594, 77.2066] },
      { name: "AIIMS", time: "08:27 AM", coordinates: [28.5672, 77.21] },
      { name: "INA Market", time: "08:38 AM", coordinates: [28.5756, 77.2089] },
      { name: "India Gate", time: "08:52 AM", coordinates: [28.6129, 77.2295] },
      { name: "Connaught Place", time: "09:05 AM", coordinates: [28.6315, 77.2167] },
    ],
  },
  {
    id: "city-118",
    busNumber: "CITY-118",
    from: "Green Park",
    to: "Connaught Place",
    departure: "08:45 AM",
    arrival: "09:38 AM",
    duration: "53 min",
    fare: "₹25",
    status: "On Time",
    stops: [
      { name: "Green Park", time: "08:45 AM", coordinates: [28.5594, 77.2066] },
      { name: "Hauz Khas", time: "08:56 AM", coordinates: [28.5494, 77.2001] },
      { name: "AIIMS", time: "09:09 AM", coordinates: [28.5672, 77.21] },
      { name: "INA Market", time: "09:20 AM", coordinates: [28.5756, 77.2089] },
      { name: "Connaught Place", time: "09:38 AM", coordinates: [28.6315, 77.2167] },
    ],
  },
  {
    id: "express-77",
    busNumber: "EXPRESS-77",
    from: "AIIMS",
    to: "Connaught Place",
    departure: "09:25 AM",
    arrival: "09:58 AM",
    duration: "33 min",
    fare: "₹30",
    status: "Fast Route",
    stops: [
      { name: "AIIMS", time: "09:25 AM", coordinates: [28.5672, 77.21] },
      { name: "INA Market", time: "09:34 AM", coordinates: [28.5756, 77.2089] },
      { name: "India Gate", time: "09:47 AM", coordinates: [28.6129, 77.2295] },
      { name: "Connaught Place", time: "09:58 AM", coordinates: [28.6315, 77.2167] },
    ],
  },
  {
    id: "city-204",
    busNumber: "CITY-204",
    from: "Dwarka",
    to: "Rajiv Chowk",
    departure: "09:00 AM",
    arrival: "10:05 AM",
    duration: "65 min",
    fare: "₹35",
    status: "On Time",
    stops: [
      { name: "Dwarka Sec-21", time: "09:00 AM", coordinates: [28.5523, 77.0586] },
      { name: "Janakpuri", time: "09:18 AM", coordinates: [28.6219, 77.0824] },
      { name: "Rajouri Garden", time: "09:34 AM", coordinates: [28.6468, 77.1225] },
      { name: "Karol Bagh", time: "09:52 AM", coordinates: [28.6518, 77.1909] },
      { name: "Rajiv Chowk", time: "10:05 AM", coordinates: [28.6328, 77.2197] },
    ],
  },
  {
    id: "metro-312",
    busNumber: "METRO-312",
    from: "Lajpat Nagar",
    to: "India Gate",
    departure: "10:20 AM",
    arrival: "10:55 AM",
    duration: "35 min",
    fare: "₹20",
    status: "Few Seats",
    stops: [
      { name: "Lajpat Nagar", time: "10:20 AM", coordinates: [28.57, 77.24] },
      { name: "Jangpura", time: "10:30 AM", coordinates: [28.5815, 77.2415] },
      { name: "Nizamuddin", time: "10:40 AM", coordinates: [28.588, 77.254] },
      { name: "Pragati Maidan", time: "10:49 AM", coordinates: [28.6127, 77.2433] },
      { name: "India Gate", time: "10:55 AM", coordinates: [28.6129, 77.2295] },
    ],
  },
  {
    id: "rapid-88",
    busNumber: "RAPID-88",
    from: "Rohini",
    to: "Kashmere Gate",
    departure: "11:10 AM",
    arrival: "12:00 PM",
    duration: "50 min",
    fare: "₹30",
    status: "Running",
    stops: [
      { name: "Rohini West", time: "11:10 AM", coordinates: [28.7148, 77.1142] },
      { name: "Pitampura", time: "11:24 AM", coordinates: [28.7033, 77.1324] },
      { name: "Azadpur", time: "11:39 AM", coordinates: [28.7077, 77.1808] },
      { name: "Civil Lines", time: "11:52 AM", coordinates: [28.6769, 77.2257] },
      { name: "Kashmere Gate", time: "12:00 PM", coordinates: [28.6676, 77.2281] },
    ],
  },
];

const schoolChildren = [
  {
    id: 1,
    name: "Aarav Sharma",
    grade: "5th",
    parent: "Rahul Sharma",
    busNumber: "BUS-101",
    pickupStop: "Green Park",
    dropStop: "School Gate A",
    pickupTime: "7:30 AM",
    arrivalTime: "8:10 AM",
    returnTime: "2:15 PM",
    status: "Waiting for pickup",
    route: "North Green Route",
    driver: "Ramesh Kumar",
    helper: "Sunita Devi",
    vehicle: "DL 01 SC 2101",
  },
  {
    id: 2,
    name: "Ananya Sharma",
    grade: "3rd",
    parent: "Rahul Sharma",
    busNumber: "BUS-101",
    pickupStop: "Green Park",
    dropStop: "School Gate A",
    pickupTime: "7:30 AM",
    arrivalTime: "8:10 AM",
    returnTime: "2:15 PM",
    status: "Waiting for pickup",
    route: "North Green Route",
    driver: "Ramesh Kumar",
    helper: "Sunita Devi",
    vehicle: "DL 01 SC 2101",
  },
  {
    id: 3,
    name: "Vivaan Patel",
    grade: "6th",
    parent: "Priya Patel",
    busNumber: "BUS-102",
    pickupStop: "Dwarka Sec-21",
    dropStop: "School Gate B",
    pickupTime: "7:45 AM",
    arrivalTime: "8:25 AM",
    returnTime: "2:30 PM",
    status: "Waiting for pickup",
    route: "West Dwarka Route",
    driver: "Imran Khan",
    helper: "Meena Joshi",
    vehicle: "DL 02 SC 4488",
  },
];

const schoolProfile = {
  name: "Security Public School",
  address: "Sector 12, Green Park Extension, New Delhi",
  transportOffice: "Transport Office: Gate 2",
  helpline: "+91 98765 43210",
  principal: "Dr. Meera Nair",
  transportHead: "Arvind Menon",
  shift: "Morning shift: 7:30 AM to 2:30 PM",
};

const schoolRoutes = [
  {
    name: "North Green Route",
    busNumber: "BUS-101",
    driver: "Ramesh Kumar",
    phone: "+91 90000 10101",
    stops: "Green Park, AIIMS, INA Market, School Gate A",
    children: 2,
    eta: "8:10 AM",
  },
  {
    name: "West Dwarka Route",
    busNumber: "BUS-102",
    driver: "Imran Khan",
    phone: "+91 90000 10202",
    stops: "Dwarka Sec-21, Janakpuri, Rajouri Garden, School Gate B",
    children: 1,
    eta: "8:25 AM",
  },
  {
    name: "Central Heritage Route",
    busNumber: "BUS-103",
    driver: "Suresh Yadav",
    phone: "+91 90000 10303",
    stops: "Lajpat Nagar, Nizamuddin, India Gate, School Gate C",
    children: 0,
    eta: "8:40 AM",
  },
];

function NavBar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-400 text-slate-950 shadow-lg shadow-yellow-400/30">
            <Bus className="h-6 w-6" />
          </span>
          <span className="text-2xl font-black tracking-tight text-slate-950">SecurityTransit</span>
        </Link>
        <div className="hidden items-center gap-8 text-sm font-semibold text-slate-700 md:flex">
          <a href="#about" className="hover:text-yellow-600">About</a>
          <a href="#contact" className="hover:text-yellow-600">Contact</a>
          <Link href="/school" className="rounded-full bg-slate-950 px-5 py-2.5 text-white shadow-lg shadow-slate-900/15 hover:bg-yellow-400 hover:text-slate-950">School Section</Link>
        </div>
        <Link href="/school" className="rounded-full bg-yellow-400 px-4 py-2 text-sm font800 text-slate-950 md:hidden">School</Link>
      </nav>
    </header>
  );
}

function Home() {
  const [, setLocation] = useLocation();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);

  function findBuses() {
    setLoading(true);
    setTimeout(() => {
      const query = new URLSearchParams({ from, to }).toString();
      setLocation(`/buses?${query}`);
    }, 700);
  }

  return (
    <main className="min-h-screen bg-[#fff8df]">
      <NavBar />
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_20%_10%,#fff4b8_0,#fff8df_28%,#f8fafc_72%)]">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(#d6b13a 1px, transparent 1px), linear-gradient(90deg, #d6b13a 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div>
            <p className="mb-5 inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-yellow-300">Smart Public Transport Tracking System for Small Cities</p>
            <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-tight text-slate-950 md:text-7xl">Find your city bus in seconds.</h1>
            <p className="mt-6 max-w-2xl text-xl leading-8 text-slate-700">A Rapido-inspired public bus prototype with route search, live simulated GPS tracking, schedules, and stop-by-stop arrival estimates.</p>
            <div className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/10">
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                <label className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 focus-within:border-yellow-400">
                  <MapPin className="h-5 w-5 text-yellow-600" />
                  <input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="From Location" className="w-full bg-transparent text-base font-semibold text-slate-950 outline-none placeholder:text-slate-400" />
                </label>
                <label className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 focus-within:border-yellow-400">
                  <LocateFixed className="h-5 w-5 text-yellow-600" />
                  <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="To Location" className="w-full bg-transparent text-base font-semibold text-slate-950 outline-none placeholder:text-slate-400" />
                </label>
                <button onClick={findBuses} className="rounded-2xl bg-yellow-400 px-8 py-4 text-base font-black text-slate-950 shadow-xl shadow-yellow-400/30 transition hover:-translate-y-0.5 hover:bg-yellow-300">
                  {loading ? "Finding..." : "Find Buses"}
                </button>
              </div>
            </div>
            <p className="mt-6 max-w-2xl rounded-2xl bg-white/70 p-4 text-sm font-semibold leading-6 text-slate-700 ring-1 ring-slate-200">This system is designed to use passenger mobile GPS data for real-time tracking in low-infrastructure cities</p>
          </div>
          <div className="relative min-h-[460px] rounded-[3rem] bg-slate-950 p-6 shadow-2xl shadow-slate-900/25">
            <div className="absolute inset-6 rounded-[2.4rem] border border-white/10 bg-[linear-gradient(135deg,rgba(250,204,21,0.18),transparent_35%),linear-gradient(45deg,rgba(255,255,255,0.08)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.08)_50%,rgba(255,255,255,0.08)_75%,transparent_75%,transparent)] bg-[length:auto,50px_50px]" />
            <div className="relative grid h-full gap-5 p-6">
              <div className="rounded-3xl bg-white p-5 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-500">Nearest bus</p>
                    <h3 className="mt-1 text-2xl font-black text-slate-950">CITY-101</h3>
                  </div>
                  <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">Live</span>
                </div>
                <div className="mt-5 h-3 rounded-full bg-slate-100"><div className="h-3 w-2/3 rounded-full bg-yellow-400" /></div>
              </div>
              <div className="ml-auto mt-10 w-64 rounded-3xl bg-yellow-400 p-5 text-slate-950 shadow-xl">
                <p className="text-sm font-bold opacity-70">ETA</p>
                <p className="text-4xl font-black">7 min</p>
                <p className="mt-2 font-semibold">Arriving at AIIMS Stop</p>
              </div>
              <div className="mt-auto rounded-3xl bg-white/10 p-5 text-white ring-1 ring-white/10">
                <p className="font-bold">Low infrastructure friendly</p>
                <p className="mt-2 text-sm text-white/70">Simulated passenger mobile GPS creates useful bus movement data without expensive city hardware.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="about" className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {["Route search", "Live tracking", "Stop ETA"].map((title, index) => (
            <div key={title} className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-lg shadow-slate-900/5">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700">{index === 0 ? <Search /> : index === 1 ? <RouteIcon /> : <Clock />}</div>
              <h3 className="text-xl font-black text-slate-950">{title}</h3>
              <p className="mt-3 leading-7 text-slate-600">Simple, responsive screens for small-city passengers to find buses and follow journeys.</p>
            </div>
          ))}
        </div>
      </section>
      <section id="contact" className="border-t border-slate-200 bg-white px-5 py-12 text-center">
        <Contact className="mx-auto mb-3 h-8 w-8 text-yellow-600" />
        <h2 className="text-3xl font-black text-slate-950">Contact City Transport Desk</h2>
        <p className="mt-3 text-slate-600">Use this prototype for small city bus discovery, schedules, and simulated live tracking.</p>
      </section>
    </main>
  );
}

function BusList() {
  const [, setLocation] = useLocation();
  const [busFilter, setBusFilter] = useState("");
  const [timeFilter, setTimeFilter] = useState("");
  const params = new URLSearchParams(window.location.search);
  const from = params.get("from")?.toLowerCase() || "";
  const to = params.get("to")?.toLowerCase() || "";

  const visibleBuses = useMemo(() => {
    return buses.filter((bus) => {
      const stopNames = bus.stops.map((stop) => stop.name.toLowerCase());
      const fromIndex = from
        ? stopNames.findIndex((name) => name.includes(from) || from.includes(name))
        : 0;
      const toIndex = to
        ? stopNames.findIndex((name) => name.includes(to) || to.includes(name))
        : stopNames.length - 1;
      const routeMatch = fromIndex !== -1 && toIndex !== -1 && fromIndex < toIndex;
      const busMatch = !busFilter || bus.busNumber.toLowerCase().includes(busFilter.toLowerCase());
      const timeMatch = !timeFilter || bus.departure.toLowerCase().includes(timeFilter.toLowerCase()) || bus.arrival.toLowerCase().includes(timeFilter.toLowerCase());
      return routeMatch && busMatch && timeMatch;
    });
  }, [from, to, busFilter, timeFilter]);

  return (
    <main className="min-h-screen bg-slate-50">
      <NavBar />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-[2rem] bg-slate-950 p-8 text-white md:flex-row md:items-end">
          <div>
            <p className="font-bold text-yellow-300">Available buses</p>
            <h1 className="mt-2 text-4xl font-black">Choose your ride</h1>
            <p className="mt-3 text-slate-300">
              Showing all public buses present on this route. Filter by bus number or time.
            </p>
            {(from || to) && (
              <p className="mt-2 text-sm font-bold text-yellow-200">
                Route search: {params.get("from") || "Any start"} to {params.get("to") || "Any destination"}
              </p>
            )}
          </div>
          <button onClick={() => setLocation("/")} className="rounded-full bg-yellow-400 px-5 py-3 font-black text-slate-950">Change Route</button>
        </div>
        <div className="mb-7 grid gap-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5 md:grid-cols-2">
          <input value={busFilter} onChange={(e) => setBusFilter(e.target.value)} placeholder="Filter by bus number" className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 font-semibold outline-none focus:border-yellow-400" />
          <input value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} placeholder="Filter by time" className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 font-semibold outline-none focus:border-yellow-400" />
        </div>
        <div className="grid gap-5">
          {visibleBuses.length === 0 && <div className="rounded-[2rem] bg-white p-10 text-center font-bold text-slate-600">No buses found. Try another route or clear filters.</div>}
          {visibleBuses.map((bus) => (
            <article key={bus.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-black text-slate-950">{bus.busNumber}</h2>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">{bus.status}</span>
                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-bold text-yellow-700">{bus.fare}</span>
                  </div>
                  <p className="mt-3 text-lg font-bold text-slate-700">{bus.from} to {bus.to}</p>
                  <div className="mt-5 grid gap-3 text-sm font-semibold text-slate-600 sm:grid-cols-4">
                    <span className="rounded-2xl bg-slate-50 p-4">Departure: <b className="text-slate-950">{bus.departure}</b></span>
                    <span className="rounded-2xl bg-slate-50 p-4">Arrival: <b className="text-slate-950">{bus.arrival}</b></span>
                    <span className="rounded-2xl bg-slate-50 p-4">Duration: <b className="text-slate-950">{bus.duration}</b></span>
                    <span className="rounded-2xl bg-slate-50 p-4">Stops: <b className="text-slate-950">{bus.stops.length}</b></span>
                  </div>
                </div>
                <button onClick={() => setLocation(`/bus/${bus.id}`)} className="rounded-2xl bg-slate-950 px-6 py-4 font-black text-white hover:bg-yellow-400 hover:text-slate-950">View Live Location</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function BusDetails({ params }: { params: { busId: string } }) {
  const bus = buses.find((item) => item.id === params.busId) || buses[0];
  const [markerIndex, setMarkerIndex] = useState(0);
  const route = bus.stops.map((stop) => stop.coordinates);

  useEffect(() => {
    const interval = setInterval(() => {
      setMarkerIndex((current) => (current + 1) % bus.stops.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [bus.stops.length]);

  const currentStop = bus.stops[markerIndex];
  const nextStop = bus.stops[Math.min(markerIndex + 1, bus.stops.length - 1)];

  return (
    <main className="min-h-screen bg-slate-50">
      <NavBar />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 rounded-[2rem] bg-slate-950 p-8 text-white">
          <p className="font-bold text-yellow-300">Live route details</p>
          <h1 className="mt-2 text-4xl font-black">{bus.busNumber}</h1>
          <p className="mt-3 text-slate-300">{bus.from} to {bus.to} · Final estimated arrival {bus.arrival}</p>
          <div className="mt-5 grid gap-3 text-sm font-bold md:grid-cols-3">
            <span className="rounded-2xl bg-white/10 p-4 text-yellow-200">Live location: {currentStop.name}</span>
            <span className="rounded-2xl bg-white/10 p-4 text-yellow-200">Next stop: {nextStop.name}</span>
            <span className="rounded-2xl bg-white/10 p-4 text-yellow-200">ETA there: {nextStop.time}</span>
          </div>
        </div>
        <div className="grid gap-7 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5">
            <h2 className="mb-5 text-2xl font-black text-slate-950">Full route stops</h2>
            <div className="space-y-4">
              {bus.stops.map((stop, index) => (
                <div key={stop.name} className={`flex gap-4 rounded-2xl p-4 ${index === markerIndex ? "bg-yellow-100 ring-2 ring-yellow-300" : "bg-slate-50"}`}>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-black text-white">{index + 1}</div>
                  <div>
                    <h3 className="font-black text-slate-950">{stop.name}</h3>
                    <p className="mt-1 text-sm font-semibold text-slate-600">Estimated arrival: {stop.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-lg shadow-slate-900/5">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-2xl font-black text-slate-950">Leaflet live map</h2>
                <p className="text-sm font-semibold text-slate-500">Moving bus marker updates every 2.5 seconds</p>
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">Live: {currentStop.name}</span>
            </div>
            <div className="h-[560px]">
              <MapContainer center={route[0]} zoom={12} scrollWheelZoom className="h-full w-full">
                <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Polyline positions={route} pathOptions={{ color: "#facc15", weight: 7 }} />
                {bus.stops.map((stop) => (
                  <CircleMarker key={stop.name} center={stop.coordinates} radius={8} pathOptions={{ color: "#0f172a", fillColor: "#ffffff", fillOpacity: 1 }}>
                    <Popup>{stop.name}<br />ETA: {stop.time}</Popup>
                  </CircleMarker>
                ))}
                <CircleMarker center={currentStop.coordinates} radius={15} pathOptions={{ color: "#111827", fillColor: "#facc15", fillOpacity: 1, weight: 4 }}>
                  <Popup>Bus {bus.busNumber}<br />Currently near {currentStop.name}</Popup>
                </CircleMarker>
              </MapContainer>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function SchoolSection() {
  const [selectedChildId, setSelectedChildId] = useState(schoolChildren[0].id);
  const [parentSearch, setParentSearch] = useState("");
  const [otpEvent, setOtpEvent] = useState<{
    childName: string;
    otp: string;
    place: string;
    time: string;
    busNumber: string;
  } | null>(null);

  const selectedChild = schoolChildren.find((child) => child.id === selectedChildId) || schoolChildren[0];
  const searchedChildren = schoolChildren.filter((child) =>
    child.name.toLowerCase().includes(parentSearch.toLowerCase()),
  );

  function sendPickupOtp() {
    setOtpEvent({
      childName: selectedChild.name,
      otp: Math.floor(1000 + Math.random() * 9000).toString(),
      place: selectedChild.pickupStop,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      busNumber: selectedChild.busNumber,
    });
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <NavBar />
      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-14 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div className="rounded-[2.5rem] bg-slate-950 p-10 text-white shadow-2xl shadow-slate-900/20">
          <p className="mb-4 inline-flex rounded-full bg-yellow-400 px-4 py-2 text-sm font-black text-slate-950">School Section</p>
          <h1 className="text-5xl font-black leading-tight">{schoolProfile.name} transport tracking.</h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">Rapido-style school bus OTP tracking with school details, route timing, driver contacts, parent confirmation, and transport office helpline.</p>
          <div className="mt-6 grid gap-3 text-sm font-bold text-slate-200 sm:grid-cols-2">
            <span className="rounded-2xl bg-white/10 p-3"><MapPin className="mb-1 h-4 w-4 text-yellow-300" />{schoolProfile.address}</span>
            <span className="rounded-2xl bg-white/10 p-3"><Phone className="mb-1 h-4 w-4 text-yellow-300" />{schoolProfile.helpline}</span>
          </div>
          <Link href="/login" className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-yellow-400 px-6 py-4 font-black text-slate-950 hover:bg-yellow-300">Login as Admin or Parent <ArrowRight className="h-5 w-5" /></Link>
        </div>
        <div className="grid gap-5">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-lg shadow-slate-900/5">
            <Building2 className="mb-4 h-10 w-10 text-yellow-600" />
            <h2 className="text-2xl font-black text-slate-950">School information</h2>
            <p className="mt-3 leading-7 text-slate-600">{schoolProfile.transportOffice} · Transport Head: {schoolProfile.transportHead} · {schoolProfile.shift}</p>
          </div>
          <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-lg shadow-slate-900/5">
            <ShieldCheck className="mb-4 h-10 w-10 text-yellow-600" />
            <h2 className="text-2xl font-black text-slate-950">Parent and admin control</h2>
            <p className="mt-3 leading-7 text-slate-600">Admins send pickup OTPs. Parents search their child name to see bus presence, route, driver, pickup stop, drop gate, and expected arrival.</p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-10">
        <div className="grid gap-5 md:grid-cols-4">
          {[
            { icon: <Bus className="h-6 w-6" />, label: "Active school buses", value: "3" },
            { icon: <UserCheck className="h-6 w-6" />, label: "Registered students", value: String(schoolChildren.length) },
            { icon: <Navigation className="h-6 w-6" />, label: "Covered routes", value: String(schoolRoutes.length) },
            { icon: <Gauge className="h-6 w-6" />, label: "Average morning ETA", value: "8:25 AM" },
          ].map((item) => (
            <div key={item.label} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700">{item.icon}</div>
              <p className="text-3xl font-black text-slate-950">{item.value}</p>
              <p className="mt-1 text-sm font-bold text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-10">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5">
          <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="font-bold text-yellow-600">School route directory</p>
              <h2 className="mt-1 text-3xl font-black text-slate-950">Buses, drivers, stops, and ETA</h2>
            </div>
            <span className="rounded-full bg-slate-950 px-4 py-2 text-sm font-black text-yellow-300">Live-ready transport board</span>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {schoolRoutes.map((route) => (
              <div key={route.busNumber} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black text-slate-950">{route.name}</h3>
                    <p className="mt-1 font-mono text-sm font-bold text-yellow-700">{route.busNumber}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-700">{route.children} students</span>
                </div>
                <div className="mt-4 space-y-2 text-sm font-semibold text-slate-700">
                  <p><Contact className="mr-2 inline h-4 w-4 text-yellow-700" />Driver: <b className="text-slate-950">{route.driver}</b></p>
                  <p><Phone className="mr-2 inline h-4 w-4 text-yellow-700" />{route.phone}</p>
                  <p><Clock className="mr-2 inline h-4 w-4 text-yellow-700" />School ETA: <b className="text-slate-950">{route.eta}</b></p>
                  <p><RouteIcon className="mr-2 inline h-4 w-4 text-yellow-700" />{route.stops}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="font-bold text-yellow-600">Admin pickup component</p>
              <h2 className="mt-1 text-3xl font-black text-slate-950">Send pickup OTP</h2>
              <p className="mt-2 text-slate-600">When the driver picks a child, admin selects the child and sends a Rapido-style OTP notification to the parent.</p>
            </div>
            <KeyRound className="h-10 w-10 shrink-0 text-yellow-600" />
          </div>
          <div className="grid gap-4">
            <label className="grid gap-2">
              <span className="text-sm font-black text-slate-700">Select child</span>
              <select
                value={selectedChildId}
                onChange={(event) => setSelectedChildId(Number(event.target.value))}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 font-bold text-slate-950 outline-none focus:border-yellow-400"
              >
                {schoolChildren.map((child) => (
                  <option key={child.id} value={child.id}>{child.name} · {child.busNumber}</option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 rounded-2xl bg-slate-50 p-5 text-sm font-semibold text-slate-700 sm:grid-cols-2">
              <span>School: <b className="text-slate-950">{schoolProfile.name}</b></span>
              <span>Route: <b className="text-slate-950">{selectedChild.route}</b></span>
              <span>Pickup stop: <b className="text-slate-950">{selectedChild.pickupStop}</b></span>
              <span>Bus: <b className="text-slate-950">{selectedChild.busNumber}</b></span>
              <span>Scheduled pickup: <b className="text-slate-950">{selectedChild.pickupTime}</b></span>
              <span>School arrival: <b className="text-slate-950">{selectedChild.arrivalTime}</b></span>
              <span>Driver: <b className="text-slate-950">{selectedChild.driver}</b></span>
              <span>Helper: <b className="text-slate-950">{selectedChild.helper}</b></span>
            </div>
            <button onClick={sendPickupOtp} className="rounded-2xl bg-yellow-400 px-6 py-4 font-black text-slate-950 shadow-xl shadow-yellow-400/25 hover:bg-yellow-300">
              Mark Picked Up & Send OTP
            </button>
            {otpEvent && (
              <div className="rounded-2xl border-2 border-yellow-300 bg-yellow-50 p-5">
                <div className="flex items-center gap-3">
                  <Bell className="h-6 w-6 text-yellow-700" />
                  <h3 className="text-xl font-black text-slate-950">Parent message sent</h3>
                </div>
                <p className="mt-3 leading-7 text-slate-700">
                  OTP <b className="text-slate-950">{otpEvent.otp}</b>: Your child <b>{otpEvent.childName}</b> is picked up by <b>{otpEvent.busNumber}</b> at <b>{otpEvent.time}</b> from <b>{otpEvent.place}</b>.
                </p>
              </div>
            )}
          </div>
        </div>
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="font-bold text-yellow-600">Parent confirmation component</p>
              <h2 className="mt-1 text-3xl font-black text-slate-950">Search child status</h2>
              <p className="mt-2 text-slate-600">Parent searches a child name and gets bus, pickup, arrival, and OTP confirmation information.</p>
            </div>
            <UserCheck className="h-10 w-10 shrink-0 text-yellow-600" />
          </div>
          <div className="relative mb-5">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={parentSearch}
              onChange={(event) => setParentSearch(event.target.value)}
              placeholder="Search child name"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 font-bold text-slate-950 outline-none focus:border-yellow-400"
            />
          </div>
          <div className="space-y-4">
            {(parentSearch ? searchedChildren : schoolChildren).map((child) => {
              const isOtpChild = otpEvent?.childName === child.name;
              return (
                <div key={child.id} className={`rounded-2xl border p-5 ${isOtpChild ? "border-yellow-300 bg-yellow-50" : "border-slate-200 bg-slate-50"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-black text-slate-950">{child.name}</h3>
                      <p className="mt-1 text-sm font-bold text-slate-500">{child.grade} · {schoolProfile.name} · Parent: {child.parent}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${isOtpChild ? "bg-yellow-400 text-slate-950" : "bg-white text-slate-700"}`}>
                      {isOtpChild ? "On bus" : child.status}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm font-semibold text-slate-700 sm:grid-cols-2">
                    <span>Bus number: <b className="text-slate-950">{child.busNumber}</b></span>
                    <span>Route: <b className="text-slate-950">{child.route}</b></span>
                    <span>Driver: <b className="text-slate-950">{child.driver}</b></span>
                    <span>Vehicle: <b className="text-slate-950">{child.vehicle}</b></span>
                    <span>Pickup: <b className="text-slate-950">{child.pickupTime}</b></span>
                    <span>School arrival: <b className="text-slate-950">{child.arrivalTime}</b></span>
                    <span>Return arrival: <b className="text-slate-950">{child.returnTime}</b></span>
                    <span>Pickup stop: <b className="text-slate-950">{child.pickupStop}</b></span>
                    <span>Drop stop: <b className="text-slate-950">{child.dropStop}</b></span>
                  </div>
                  {isOtpChild && (
                    <p className="mt-4 rounded-xl bg-white p-3 text-sm font-bold text-slate-800">
                      OTP confirmation received: {otpEvent.otp} · Picked at {otpEvent.time} from {otpEvent.place}
                    </p>
                  )}
                </div>
              );
            })}
            {parentSearch && searchedChildren.length === 0 && (
              <div className="rounded-2xl bg-slate-50 p-6 text-center font-bold text-slate-500">No child found with this name.</div>
            )}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-2xl shadow-slate-900/20">
          <div className="mb-5 flex items-center gap-3">
            <ClipboardCheck className="h-8 w-8 text-yellow-300" />
            <div>
              <p className="font-bold text-yellow-300">Daily safety checklist</p>
              <h2 className="text-2xl font-black">Transport team verification before every trip</h2>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            {["Driver ID verified", "Bus GPS active", "Parent OTP ready", "First-aid kit checked", "Helper assigned", "Route stops loaded", "Emergency contact active", "Attendance list synced"].map((item) => (
              <div key={item} className="rounded-2xl bg-white/10 p-4 text-sm font-bold text-slate-100">
                <CalendarDays className="mb-2 h-4 w-4 text-yellow-300" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function AdminRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/admin/dashboard" component={AdminDashboard} />
        <Route path="/admin/buses" component={AdminBuses} />
        <Route path="/admin/students" component={AdminStudents} />
        <Route path="/admin/bus/:busId" component={AdminBusDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function ParentRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/parent/dashboard" component={ParentDashboard} />
        <Route path="/parent/child/:studentId" component={ParentChildDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/buses" component={BusList} />
      <Route path="/bus/:busId" component={BusDetails} />
      <Route path="/school" component={SchoolSection} />
      <Route path="/login" component={Login} />
      <Route path="/admin/*" component={AdminRoutes} />
      <Route path="/parent/*" component={ParentRoutes} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
