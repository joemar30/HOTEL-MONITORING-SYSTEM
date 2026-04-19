# Hotel Reservation System — Setup Guide

## 📁 Project Structure

```
HOTEL RESERVATION SYSTEM/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       ← Database schema
│   │   └── seed.js             ← Sample data seeder
│   ├── src/
│   │   ├── controllers/        ← Business logic
│   │   ├── middleware/         ← JWT auth guard
│   │   └── routes/             ← API route definitions
│   ├── .env                    ← Environment variables
│   ├── server.js               ← Express entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/api.js          ← Axios API client
    │   ├── context/            ← Auth context
    │   ├── components/         ← Reusable components
    │   └── pages/              ← All page components
    ├── index.html
    └── package.json
```

---

## ⚙️ Step-by-Step Setup

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Run Prisma Migrations

```bash
npx prisma migrate dev --name init
```

### 3. Seed the Database with Sample Data

```bash
npm run seed
```

### 4. Start the Backend Server

```bash
npm run dev
```
> API will run on **http://localhost:5000**

### 5. Install & Start Frontend (in a new terminal)

```bash
cd frontend
npm install
npm run dev
```
> Frontend will run on **http://localhost:5173**

### 6. Open Prisma Studio (optional, visual DB browser)

```bash
cd backend
npm run studio
```
> Opens at **http://localhost:5555**

---

## 🔑 Default Login Credentials

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| Admin | admin@luxehotel.com      | admin123   |
| User  | john@example.com         | user123    |
| User  | jane@example.com         | user123    |

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint              | Access  | Description           |
|--------|-----------------------|---------|-----------------------|
| POST   | /api/auth/register    | Public  | Register new user     |
| POST   | /api/auth/login       | Public  | Login, returns JWT    |
| GET    | /api/auth/me          | User    | Get own profile       |
| GET    | /api/auth/users       | Admin   | List all users        |

### Rooms
| Method | Endpoint              | Access  | Description           |
|--------|-----------------------|---------|-----------------------|
| GET    | /api/rooms            | Public  | List rooms (filters)  |
| GET    | /api/rooms/:id        | Public  | Get room detail       |
| POST   | /api/rooms            | Admin   | Create room           |
| PUT    | /api/rooms/:id        | Admin   | Update room           |
| DELETE | /api/rooms/:id        | Admin   | Delete room           |

### Reservations
| Method | Endpoint                       | Access | Description               |
|--------|--------------------------------|--------|---------------------------|
| POST   | /api/reservations              | User   | Create reservation        |
| GET    | /api/reservations/my           | User   | My booking history        |
| GET    | /api/reservations              | Admin  | All reservations          |
| GET    | /api/reservations/:id          | Both   | Reservation detail        |
| PATCH  | /api/reservations/:id/status   | Admin  | Update status             |
| DELETE | /api/reservations/:id          | Both   | Cancel reservation        |

### Reports (Admin Only)
| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | /api/reports/dashboard          | Stats summary            |
| GET    | /api/reports/bookings-summary   | Monthly breakdown        |
| GET    | /api/reports/room-occupancy     | Occupancy by type        |
| GET    | /api/reports/recent-activity    | Recent 8 reservations    |

---

## ✨ Features

- ✅ JWT Authentication with role-based access (Admin / User)
- ✅ Real-time date conflict detection (no double booking)
- ✅ Room filtering (type, price, capacity, dates)
- ✅ Booking status flow: Pending → Approved → Checked In → Completed
- ✅ Admin dashboard with occupancy analytics
- ✅ Prisma Studio for visual DB management
- ✅ Dark luxury UI with gold accents
- ✅ Fully responsive design
