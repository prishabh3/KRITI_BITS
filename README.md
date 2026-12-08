# KRITI — Kakatiya Center for Rural Innovations, Technology & Impact

A full-stack website for KRITI that presents the center's mission and initiatives, and includes an admin panel for recording and publishing impact data.

## Features

- **Multi-page site**: Home, About, Program Head, Initiatives, Contact, and a public Impact Dashboard
- **Responsive design**: Works on desktop, tablet, and mobile
- **Admin panel**: JWT-protected dashboard for creating, editing, and deleting impact entries
- **CSV export**: Download all impact entries from the admin panel
- **Live statistics**: Aggregated metrics (people helped, funding, cost per person) on the homepage and public dashboard
- **Zero-build frontend**: Plain HTML and JavaScript with Tailwind CSS loaded from a CDN

## Tech Stack

| Layer    | Technology                                              |
|----------|---------------------------------------------------------|
| Frontend | HTML5, Vanilla JavaScript, Tailwind CSS, Font Awesome   |
| Backend  | Node.js, Express                                        |
| Database | SQLite3                                                 |
| Auth     | JSON Web Tokens, bcryptjs                               |
| Other    | CORS, express-validator, dotenv                         |

## Project Structure

```
KRITI/
├── backend/
│   ├── config/database.js     # SQLite setup and admin seeding
│   ├── middleware/auth.js     # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js            # Login / verify / logout
│   │   ├── entries.js         # Impact entries CRUD
│   │   └── stats.js           # Aggregated statistics
│   ├── server.js              # Express entry point (also serves the frontend)
│   ├── package.json
│   └── .env.example           # Environment variable template
├── index.html                 # Home
├── about.html                 # About KRITI
├── program-head.html          # Program Head role
├── initiatives.html           # Initiatives
├── contact.html               # Contact
├── dashboard.html             # Public impact dashboard
├── admin.html                 # Admin panel
├── api.js                     # Frontend API client
├── script.js                  # Shared frontend logic
├── admin.js                   # Admin panel logic
├── home-stats.js              # Homepage statistics
├── public-dashboard.js        # Public dashboard logic
└── styles.css                 # Custom styles
```

## Getting Started

### Prerequisites

- Node.js 14 or later
- npm

### Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set your own values:

| Variable         | Description                                         |
|------------------|-----------------------------------------------------|
| `PORT`           | Port the server listens on (default `3000`)         |
| `JWT_SECRET`     | Long random string used to sign tokens (required)   |
| `ADMIN_USERNAME` | Username for the admin account created on first run |
| `ADMIN_PASSWORD` | Password for that admin account                     |
| `NODE_ENV`       | `development` or `production`                       |

A strong secret can be generated with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Run

```bash
npm start        # production
npm run dev      # development with auto-reload (nodemon)
```

Then open `http://localhost:3000`. The SQLite database (`kriti.db`) is created automatically on first run, along with the admin account from your `.env`.

### Admin Access

Go to `http://localhost:3000/admin.html`, or click the KRITI logo five times on the homepage to reveal the admin link. Sign in with the credentials you set in `.env`.

## API Reference

Base URL: `http://localhost:3000/api`

| Method | Endpoint           | Auth | Description                       |
|--------|--------------------|------|-----------------------------------|
| GET    | `/health`          | No   | Health check                      |
| POST   | `/auth/login`      | No   | Log in and receive a JWT          |
| GET    | `/auth/verify`     | Yes  | Check that a token is valid       |
| POST   | `/auth/logout`     | No   | Log out (token removed client-side) |
| GET    | `/entries`         | No   | List all impact entries           |
| POST   | `/entries`         | Yes  | Create an entry                   |
| PUT    | `/entries/:id`     | Yes  | Update an entry                   |
| DELETE | `/entries/:id`     | Yes  | Delete an entry                   |
| GET    | `/stats`           | No   | Aggregated statistics             |

Authenticated requests send the token as `Authorization: Bearer <token>`.

**Create entry body**

```json
{
  "peopleCount": 100,
  "fundingAmount": 50000,
  "description": "Clean water initiative",
  "date": "2024-01-15"
}
```

**Stats response**

```json
{
  "totalPeople": 1500,
  "totalFunding": 500000,
  "avgPerPerson": 333.33,
  "totalEntries": 15
}
```

## Security

- Passwords hashed with bcrypt
- Stateless JWT authentication with 24-hour expiry
- Input validation on API endpoints
- Parameterized SQL queries
- Secrets kept in `.env`, which is excluded from version control

## Customization

Theme colors are CSS variables in `styles.css`:

| Name          | Value     |
|---------------|-----------|
| Primary       | `#C85A3A` |
| Primary Light | `#E07A5F` |
| Primary Dark  | `#A0452A` |
| Earth Brown   | `#8B6F47` |
| Warm Orange   | `#F4A261` |
| Sage Green    | `#6B8E5A` |

Fonts: Poppins (body) and Playfair Display (headings).

## License

© 2024 KRITI — Kakatiya Center for Rural Innovations, Technology & Impact. All rights reserved.
