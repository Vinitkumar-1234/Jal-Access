# Jal Access

A smart rural water distribution and tubewell access management platform designed to solve unfair water allocation, manual scheduling conflicts, misuse of access, billing disputes, and poor transparency.

## Project Structure

```
/jal-access
├── frontend/
│    ├── index.html
│    ├── styles.css
│    ├── app.js
├── backend/
│    ├── server.js
│    ├── package.json
│    ├── config/
│    │    ├── auth.js
│    │    ├── db.js
│    ├── controllers/
│    ├── middleware/
│    ├── models/
│    ├── routes/
├── database/
│    ├── jal_access.sql
├── README.md
```

## Demo Credentials

- Admin: `admin@jalaccess.local` / `Admin@123`
- Tubewell Owner: `owner@jalaccess.local` / `Admin@123`
- Farmer: `arjun@farm.local` / `Admin@123`

> The demo credentials are seeded in the SQL file using hashed passwords.

## Installation

### Backend

1. Open a terminal in `jal-access/backend`
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in `backend/` with the following content:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=123456789
DB_NAME=jal_access
JWT_SECRET=your_super_secure_secret
PORT=4000
```

4. Start the backend server:

```bash
npm start
```

### Frontend

1. Open a terminal in `jal-access/frontend`
2. Install dependencies:

```bash
npm install
```

3. Start the frontend server:

```bash
npm start
```

4. Open `http://localhost:3000` in your browser.

## MySQL Setup

1. Launch MySQL 8+
2. Run the SQL script located at `jal-access/database/jal_access.sql`

```bash
mysql -u root -p < jal-access/database/jal_access.sql
```

3. Confirm the database created tables, views, procedures, and seed data.

## Backend API Documentation

Base URL: `http://localhost:4000/api`

### Authentication

- `POST /auth/login`
  - body: `{ email, password }`
- `POST /auth/change-password`
  - auth: Bearer token
  - body: `{ oldPassword, newPassword }`

### Farmer Management

- `POST /farmers`
  - auth: Admin
  - body: `{ first_name, last_name, email, phone, village, tubewell_id }`
- `GET /farmers`
  - auth: Admin, TubewellOwner
- `PUT /farmers/:id`
  - auth: Admin
- `PATCH /farmers/:id/status`
  - auth: Admin
  - body: `{ status: 'active' | 'blocked' }`

### Tubewell Management

- `POST /tubewells`
  - auth: Admin, TubewellOwner
- `GET /tubewells`
  - auth: any authenticated user
- `PUT /tubewells/:id`
  - auth: Admin, TubewellOwner
- `PATCH /tubewells/:id/status`
  - auth: Admin, TubewellOwner

### Water Scheduling

- `POST /schedules`
  - auth: Admin, TubewellOwner
  - body: `{ tubewell_id, farmer_id, start_time, end_time, notes }`
- `GET /schedules`
  - auth: any authenticated user
- `DELETE /schedules/:id`
  - auth: Admin, TubewellOwner

### Access Requests

- `POST /requests`
  - auth: Farmer
  - body: `{ farmer_id, tubewell_id, requested_date, notes }`
- `PATCH /requests/:id`
  - auth: Admin, TubewellOwner
  - body: `{ status: 'approved' | 'rejected', owner_notes }`
- `GET /requests`
  - auth: any authenticated user

### Usage Tracking

- `POST /usage`
  - auth: Admin, TubewellOwner
  - body: `{ farmer_id, tubewell_id, start_time, end_time, liters_consumed }`
- `GET /usage`
  - auth: any authenticated user

### Payments & Billing

- `POST /payments`
  - auth: Admin, TubewellOwner, Farmer
  - body: `{ farmer_id, amount, payment_date, status }`
- `GET /payments`
  - auth: any authenticated user

### Dispute Management

- `POST /disputes`
  - auth: Farmer, Admin, TubewellOwner
  - body: `{ farmer_id, issue_type, description }`
- `PATCH /disputes/:id`
  - auth: Admin
  - body: `{ status, resolution_notes }`
- `GET /disputes`
  - auth: any authenticated user

### Reports & Analytics

- `GET /reports/dashboard`
- `GET /reports/daily-usage`
- `GET /reports/farmer-summary`
- `GET /reports/payment-summary`
- `GET /reports/pending-requests`

## Sample API Requests

### Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@jalaccess.local","password":"Admin@123"}'
```

### Create a Farmer

```bash
curl -X POST http://localhost:4000/api/farmers \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"first_name":"Mira","last_name":"Shah","email":"mira@farm.local","phone":"9876500999","village":"South Field","tubewell_id":1}'
```

### Generate Monthly Billing (SQL Stored Procedure)

```sql
CALL sp_generate_monthly_billing('2026-05-01');
```

### Block / Unblock Farmer (SQL Stored Procedure)

```sql
CALL sp_block_unblock_farmer(3, 'blocked');
```

## Validation & Error Handling

- Inputs are validated using `Joi` in backend middleware.
- JWT authentication protects every API route.
- Role-based middleware checks permissions for Admin, TubewellOwner, and Farmer roles.
- Rate limiting is enabled to protect APIs from abuse.
- Error responses are returned as JSON with clear messages.

## Deployment Guide

### Localhost

1. Run MySQL and import `database/jal_access.sql`.
2. Set environment variables in `.env`.
3. Start backend from `backend/` with `npm start`.
4. Open `frontend/index.html` or serve from any static host.

### Render / Railway

1. Connect repository to Render or Railway.
2. Set environment variables for database and JWT in service settings.
3. Deploy backend as a Node.js app from `backend/server.js`.
4. Import SQL into a managed MySQL instance.
5. Deploy frontend to Vercel or serve as static assets.

### Vercel frontend

1. Add `frontend/` as a static site in Vercel.
2. Set rewrites or environment variables if using API base paths.
3. Point the frontend API calls to the hosted backend.

### MySQL cloud deployment

1. Provision MySQL 8+ on AWS RDS, Azure Database for MySQL, Google Cloud SQL, Railway, or PlanetScale.
2. Update `.env` with cloud host, port, user, password, and database name.
3. Import `jal_access.sql` into the cloud database.
4. Ensure network rules allow backend access.

## Notes

- The frontend is a mobile-first responsive SPA built with modern CSS and Chart.js.
- The backend is modular, uses Express middleware, and stores logs in `audit_log`.
- The database schema includes foreign keys, indexes, views, and stored procedures.
- Seed data includes demo admin, owner, farmers, tubewells, schedules, usage logs, payments, and disputes.

---

Thank you for choosing Jal Access for smarter rural water distribution.
