# Hostel Management System (Haustel Hub)

A web-based **Hostel Management System** that digitizes hostel administration: student registration, room allocation, fee tracking, complaint handling, attendance, visitor logs, mess schedules, and in-app notifications.

## Problem Statement

Manual hostel operations (registers, spreadsheets, paper records) cause data inconsistencies, room allocation conflicts, delayed fee tracking, and slow complaint resolution. This platform centralizes those workflows for administrators, wardens, and students.

## Features

| Module | Description |
|--------|-------------|
| **Student registration** | Admins register students with roll number, contact, emergency info, and room assignment |
| **Room allocation** | Manage rooms by hostel block, type (single/double/triple), AC/Non-AC, capacity, and rent |
| **Fee management** | Generate invoices (per student or bulk), track PAID / PENDING / OVERDUE, export reports |
| **Payment interface** | Students pay via simulated UPI / Card / Online / Cash flow with transaction IDs |
| **Complaints** | Students lodge tickets; admins/wardens update status and remarks with notifications |
| **Attendance** | Wardens record nightly roll-call (Present / Absent / Late) per hostel block |
| **Notifications** | Fee, complaint, and notice events push to student notification center |
| **Notices** | Broadcast urgent/warning/info announcements to all residents |
| **Visitors** | Check-in / check-out visitor register linked to students |
| **Mess schedule** | Weekly meal plan with student feedback |
| **Outpass & room change** | Student leave requests and room change requests via complaint workflow |

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4
- **Backend:** Next.js API Routes
- **Database:** SQLite + Prisma ORM
- **Charts:** Recharts (admin analytics dashboard)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@hostel.com` | `adminpassword` |
| Warden | `warden@hostel.com` | `wardenpassword` |
| Student | `aarav@gmail.com` | `password123` |

Additional seeded students: `ananya@gmail.com`, `kabir@gmail.com` (password: `password123`).

## User Roles

- **Admin** — Full control: students, rooms, fees, complaints, notices, visitors, meals, analytics
- **Warden** — Block-level: attendance roll-call, complaints, visitors, outpass approvals, notices
- **Student** — Room details, fee payment, complaints, notices, mess menu, visitors, outpass, notifications

## Project Structure

```
src/
  app/
    api/          # REST API (auth, students, rooms, fees, complaints, attendance, notifications, …)
    components/   # AdminPortal, StudentPortal, WardenPortal, Header
  context/        # AuthContext (client session via localStorage)
  lib/            # Prisma client, notification helpers
prisma/
  schema.prisma   # Data models
  seed.ts         # Demo data
```

## Security Notes

This is an academic/demo build. Passwords are stored in plain text for simplicity. For production, use hashed passwords, server-side sessions (e.g. JWT or NextAuth), HTTPS, and role-based API authorization.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npx prisma db seed` | Reset and seed demo database |

## License

Educational / assignment use.
