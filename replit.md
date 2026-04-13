# SecurityRide - School Bus Tracking System

## Overview

SecurityRide is a smart school bus tracking system for schools. It helps administrators manage buses, students, and track pickup/dropoff events. Parents receive notifications when their children are picked up or dropped off, and can search for their children's bus status.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Session-based with express-session

## Features

- Landing page with School Bus Portal button in navbar
- Login with role selection (Admin or Parent)
- **Admin Portal**: Dashboard with stats, bus management, student management, pickup/dropoff tracking
- **Parent Portal**: View children's bus status, notification feed, search children by name
- Automatic notification to parents on pickup/dropoff events with time and location

## Test Accounts

- Admin: username `admin`, password `admin123`
- Parent 1: username `parent1`, password `parent123` (Rahul Sharma - has 2 children)
- Parent 2: username `parent2`, password `parent123` (Priya Patel - has 1 child)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Tables

- `users` — Admin and parent accounts
- `buses` — Bus information (number, driver, route, capacity, status)
- `bus_stops` — Stops along each bus route with coordinates
- `students` — Student records linked to parents and buses
- `trip_events` — Pickup/dropoff event log
- `notifications` — Parent notification feed

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
