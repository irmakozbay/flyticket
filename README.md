# FlyTicket ✈️

A full-stack flight booking web application built for CENG-3502 Dynamic Web Programming.

## Technologies Used

- Frontend: React.js
- Backend: Node.js + Express.js
- Database: MySQL (via XAMPP)
- ORM: Sequelize

## How to Run

### Requirements

- Node.js
- XAMPP (MySQL)

### Backend

1. Start XAMPP and run MySQL
2. Open terminal in `/backend`
3. Create a `.env` file with the following:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=flyticket
DB_PORT=3306
JWT_SECRET=flyticket_secret_key_2024
PORT=5000
```

4. Run: `npm install`
5. Run: `node server.js`
6. Database tables and 81 cities will be created automatically on first run.

### Frontend

1. Open terminal in `/frontend`
2. Run: `npm install`
3. Run: `npm start`
4. App will open at `http://localhost:3000`

## Admin Credentials

- Username: `admin`
- Password: `admin123`

## Features

### User Side

- Register and login with email and password
- Search flights by origin, destination and date
- View available flights with prices and seats
- Interactive seat selection map
- 2-step booking with payment simulation
- Booking confirmation page

### Admin Side

- Secure login with JWT authentication
- Add, edit, delete flights
- View all bookings
- Flight scheduling rules enforced

## Flight Scheduling Rules

1. All 81 cities of Türkiye are available
2. No two flights can depart from the same city at the same hour
3. No two flights can arrive at the same city at the same hour

## API Endpoints

- GET /cities - List all cities
- GET /flights - List all flights
- GET /flights/:id - Get single flight
- POST /flights - Create flight (Admin only)
- PUT /flights/:id - Update flight (Admin only)
- DELETE /flights/:id - Delete flight (Admin only)
- POST /tickets - Book a ticket
- GET /tickets/:email - Get tickets by email
- GET /tickets/seats/:flight_id - Get taken seats for a flight
- POST /admin/login - Admin login
- GET /admin/tickets - All bookings (Admin only)
- POST /user/register - Register a new user
- POST /user/login - User login

## Pages

- `/` - Home page (flight search)
- `/flight/:id` - Flight detail & booking
- `/confirmation` - Booking confirmation
- `/login` - User login
- `/register` - User register
- `/admin` - Admin login
- `/admin/dashboard` - Admin dashboard