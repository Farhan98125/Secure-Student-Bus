# SecurityTransit / SecurityRide

## Overview

The main website is now a React-based prototype for a Smart Public Transport Tracking System for Small Cities. It has a Rapido-style landing page, route search, bus listings, and Leaflet-based simulated live tracking. A separate School Section is available from the navbar for school bus pickup/dropoff and parent notification features.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS
- **Maps**: Leaflet + React Leaflet
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Session-based with express-session

## Main Public Transport Features

- Top navbar with logo, About, Contact, and School Section
- Home page with map-like background and centered route search
- Inputs for From Location and To Location
- Find Buses button with loading feedback
- Bus List page showing bus cards with bus number, departure time, estimated arrival, duration, fare, and status
- Filters by bus number and time
- Bus Details page with full route stops and estimated arrival time at each stop
- Leaflet map route path with moving bus marker updated every 2.5 seconds
- UI concept note: “This system is designed to use passenger mobile GPS data for real-time tracking in low-infrastructure cities”

## School Section Features

- Navbar School Section button
- School bus section explaining admin/parent flow
- Login with role selection (Admin or Parent)
- Admin portal for bus/student management and pickup/dropoff tracking
- Parent portal for children status and notifications

## Test Accounts

- Admin: username `admin`, password `admin123`
- Parent 1: username `parent1`, password `parent123`
- Parent 2: username `parent2`, password `parent123`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
