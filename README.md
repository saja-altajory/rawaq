# Rawaq | رواق

**A full-stack appointment booking system that connects clients with service centers and providers.**

رواق نظام ويب لحجز المواعيد يربط العملاء بالمراكز ومقدمي الخدمات، بواجهة عربية.

## Features

**Clients**
- Browse categories (clinics, beauty, barbers, car services, fitness, consulting, education and more)
- View a center's services and working hours, or search for a service
- Book an available time slot, then track or cancel appointments

**Providers**
- Dashboard for appointments, services, working hours and clients
- Confirm, complete or cancel bookings
- Manage the business name and category

**Across the system**
- JWT authentication with role-based access (`client` / `provider`)
- In-app notifications when a booking is made, confirmed, completed or cancelled
- Automatic logout when the session expires

## Tech stack

| Layer | Technologies |
|---|---|
| Front end | React 18, React Router, Tailwind CSS, Axios, Vite |
| Back end | Node.js, Express 5, Sequelize |
| Database | MySQL |
| Authentication | JSON Web Tokens, bcrypt |

## Getting started

You need Node.js, npm and a running MySQL server.

### 1. Clone the project

```bash
git clone https://github.com/saja-altajory/rawaq.git
cd rawaq
```

### 2. Create the database

```sql
CREATE DATABASE rawaq CHARACTER SET utf8mb4;
```

The tables and default categories are created automatically when the server first starts.

### 3. Run the back end

Create `back-end/.env`:

```env
PORT=3000
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_NAME=rawaq
DB_USER=your_mysql_user
DB_PASS=your_mysql_password

JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=24h
```

```bash
cd back-end
npm install
npm run dev
```

### 4. Run the front end

Create `front-end/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

In a second terminal, from the project root:

```bash
cd front-end
npm install
npm run dev
```

Then open <http://localhost:5173>.

## API overview

All routes start with `/api`.

| Route | Purpose |
|---|---|
| `/auth` | Register, log in, log out, view and update the profile |
| `/categories` | List service categories |
| `/providers` | List providers and view one |
| `/services` | Browse services; providers manage their own |
| `/working-hours` | View and set working hours |
| `/appointments` | Available slots, booking, cancelling and status changes |
| `/notifications` | List, mark as read and delete notifications |

## Project structure

```text
rawaq/
├── back-end/
│   └── src/
│       ├── config/        # Database connection and migration
│       ├── controllers/   # Request handling
│       ├── middelwares/   # Authentication and roles
│       ├── models/        # Sequelize models
│       ├── routers/       # API routes
│       └── utils/         # Time, tokens and notifications
└── front-end/
    └── src/
        ├── api/           # Axios client
        ├── components/    # Shared components
        ├── context/       # Authentication state
        ├── hooks/         # Reusable hooks
        ├── pages/         # Screens
        └── utils/         # Formatting and categories
```

See the [front-end README](front-end/README.md) for the full list of screens and routes (in Arabic).

## Author

**Saja Altajory** · [GitHub](https://github.com/saja-altajory)
