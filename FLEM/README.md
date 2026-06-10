# FLEM — Full-Stack Gaming Tournament Platform

FLEM is a modern esports tournament website built with HTML, CSS, JavaScript, Node.js, Express.js, MySQL, JWT authentication, browser localStorage theme management, Leaflet/OpenStreetMap, dynamic REST APIs, and an admin CRUD dashboard.

## Professional Project Description

FLEM is a full-stack gaming tournament platform where users can browse professional player profiles, search and filter gamers by game/rank/country, register for esports tournaments through a demo payment flow, view score-based leaderboards, contact the FLEM team, sign up, sign in, manage their profile, and personalize the website theme. Admin users can manage the core system data, including users, players, tournaments, leaderboard records, registrations, and contact messages through a protected dashboard.

## Demo Credentials

- Admin: `admin@flem.gg` / `password`
- User: `demo@flem.gg` / `password`

## Tech Stack

- Frontend: HTML5, CSS3, JavaScript, Fetch API, localStorage
- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: JWT + bcrypt password hashing
- Map API: Leaflet + OpenStreetMap
- Payment: Simulated gateway with generated transaction IDs

## Folder Structure

```text
FLEM/
├── database/
│   └── schema.sql
├── docs/
│   └── screenshots-list.md
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── app.js
│   ├── index.html
│   ├── players.html
│   ├── tournaments.html
│   ├── leaderboard.html
│   ├── contact.html
│   ├── signup.html
│   ├── signin.html
│   ├── profile.html
│   └── admin.html
├── server/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── asyncHandler.js
│   │   └── auth.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   └── publicData.js
│   └── server.js
├── .env.example
├── package.json
└── README.md
```

## Database Design

FLEM uses 6 relational MySQL tables.

1. `users`: stores account details, hashed password, role, theme preference, and join date.
2. `players`: stores public gamer cards with name, game, rank, country, score, avatar URL.
3. `tournaments`: stores event listings with title, game, date, fee, prize pool, slots, and status.
4. `tournament_registrations`: stores tournament participation records, user relation, tournament relation, payment status, transaction ID.
5. `leaderboard`: stores wins, losses, score, and links each leaderboard row to a player.
6. `contact_messages`: stores contact form submissions.

## Page-Wise Features

### Home
- Modern gaming hero section
- Navigation and footer
- CTA buttons: Join Tournament, View Leaderboard
- Responsive cards and animated UI

### Players
- Dynamic player cards from MySQL
- Search by player name
- Filter by game, rank, and country
- Fetch API integration

### Tournaments
- Dynamic tournament cards
- Registration form
- JavaScript validation
- Logged-in-only registration
- Simulated payment gateway
- Stores registration and transaction ID in MySQL

### Leaderboard
- Dynamic ranked leaderboard
- Backend SQL sorting by score descending
- Shows rank, player, game, wins, losses, and score

### Contact
- Contact form with validation
- Stores message in database
- Leaflet/OpenStreetMap location map

### Authentication
- Sign up with validation
- Password hashing using bcrypt
- Sign in with database verification
- JWT login token stored in browser localStorage

### Profile
- Protected route
- Displays logged-in user info from database
- Theme selector saved in localStorage and database
- Logout button

### Admin Panel
- Admin-only protected route
- Summary cards
- CRUD: users, players, tournaments, leaderboard
- Read: registrations and contact messages
- Search/filter current table
- Edit and delete buttons

## Local Setup

### 1. Install requirements

Install Node.js and MySQL.

### 2. Create database

Open MySQL and run:

```bash
mysql -u root -p < database/schema.sql
```

### 3. Configure environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then update database credentials:

```env
PORT=5000
JWT_SECRET=replace_this_with_a_long_random_secret
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=flem_db
```

### 4. Install dependencies and run

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:5000
```

## Payment Demo Rule

The tournament registration form simulates payment:

- Card number ending in `0` = failed payment
- Any other 12+ digit card number = paid payment
- Successful payment generates a transaction ID like `FLEM-...`
- Payment status and transaction ID are stored in `tournament_registrations`

## Deployment Guide

### Option A: Railway

1. Push the FLEM folder to GitHub.
2. Create a Railway project.
3. Add a MySQL service.
4. Add a Node.js service from GitHub.
5. Add environment variables from `.env.example`.
6. Use Railway MySQL variables such as `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, and `MYSQLDATABASE`.
7. Run/import `database/schema.sql` into the Railway MySQL database.
8. Start command: `npm start`.

### Option B: Render

1. Push project to GitHub.
2. Create a Web Service on Render.
3. Build command: `npm install`.
4. Start command: `npm start`.
5. Add environment variables in the Render dashboard.
6. Use a hosted MySQL database service, then import `database/schema.sql`.

## Rubric Coverage

| Rubric Area | Marks | Covered By |
|---|---:|---|
| Website Design & UI | 10 | Gaming theme, gradients, cards, dashboard, animations, responsive CSS |
| Navigation & Multi-page Structure | 5 | Home, Players, Tournaments, Leaderboard, Contact, Auth, Profile, Admin |
| Validation | 10 | JS validation on signup, signin, tournament registration, contact forms |
| Authentication System | 5 | JWT, bcrypt, protected profile/admin routes |
| Search & Filtering | 10 | Player search/filter, admin table search/filter |
| Theme System | 10 | Dark/light/neon/royal themes saved in localStorage and database |
| Backend Development | 10 | Express server, REST APIs, middleware, error handling |
| Database Design | 10 | 6 normalized MySQL tables with keys and relationships |
| CRUD Operations | 10 | Admin CRUD for users, players, tournaments, leaderboard; read registrations/messages |
| Map API | 10 | Leaflet/OpenStreetMap contact page map |
| Payment API | 10 | Simulated payment flow with transaction ID and stored payment status |

## Semester Concept Coverage: Week 1 to Week 16

1. HTML structure and semantic pages
2. CSS styling and layout
3. Responsive design and media queries
4. JavaScript DOM manipulation
5. JavaScript events and functions
6. Form validation
7. Browser storage using localStorage
8. Search and filtering
9. Theme management
10. Fetch API and JSON
11. Node.js server setup
12. Express.js routing and middleware
13. Database connectivity
14. Authentication and authorization
15. CRUD operations
16. Full-stack integration and deployment readiness

## Screenshots List

Capture these screenshots for submission:

1. Home page hero section
2. Players page with search/filter applied
3. Tournament page listing
4. Successful tournament registration message
5. Leaderboard page sorted by score
6. Contact form and map
7. Sign up page validation
8. Sign in page
9. Profile page with theme selection
10. Admin dashboard summary
11. Admin users CRUD table
12. Admin tournaments CRUD table
13. MySQL database tables screenshot
14. Live deployed website URL screenshot

## Viva / Presentation Notes

- FLEM is a full-stack esports platform, not just a static website.
- The frontend uses reusable JavaScript functions for API requests, validation, theme handling, and rendering dynamic cards/tables.
- The backend uses Express routes for authentication, public data, registrations, contact messages, and admin management.
- Passwords are never stored directly; bcrypt hashes them before saving.
- JWT protects profile and admin routes.
- Admin authorization checks the user role before allowing CRUD operations.
- MySQL stores users, players, tournaments, registrations, leaderboard rows, and contact messages.
- Player data, tournaments, and leaderboard are dynamic because the frontend fetches them from backend APIs.
- Theme preference is saved in localStorage and synced to the database.
- Leaflet/OpenStreetMap satisfies the map API requirement.
- Payment is simulated for classroom/demo use while still storing payment status and transaction ID.

## File Code Order for Review

1. `database/schema.sql`
2. `.env.example`
3. `package.json`
4. `server/config/db.js`
5. `server/middleware/auth.js`
6. `server/middleware/asyncHandler.js`
7. `server/routes/auth.js`
8. `server/routes/publicData.js`
9. `server/routes/admin.js`
10. `server/server.js`
11. `public/css/styles.css`
12. `public/js/app.js`
13. All `public/*.html` pages
