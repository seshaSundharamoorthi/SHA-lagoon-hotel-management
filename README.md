# SHA Lagoon Hotel Listings

This is my full stack hotel listing project. It shows hotel details, allows users to search hotels, and lets them add, edit, or delete listings.

I used React for the frontend and Express with PostgreSQL for the backend.

## Features

- View hotels
- Search hotels
- Filter hotels by price
- View hotel details
- Add, edit, and delete hotels
- Upload hotel images

## Tools Used

- React
- Redux Toolkit
- React Router
- Node.js
- Express.js
- PostgreSQL
- Vite

## Requirements

- Node.js
- PostgreSQL
- npm

## Running the Project

### 1. Create the database

Create a database in pgAdmin called `talasea_hotels`.

Open the database Query Tool and run:

1. `backend/db/schema.sql`
2. `backend/db/seed.sql`

This creates the hotel table and adds sample data.

### 2. Start the backend

Open a terminal inside the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file from `.env.example` and add the PostgreSQL details.

```env
PORT=5000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/talasea_hotels
CLIENT_ORIGIN=http://localhost:5173
```

Then start the backend:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 3. Start the frontend

Open another terminal inside the frontend folder:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in the browser.

When you copy the project to another laptop, its PostgreSQL database is not copied with it. Create the `talasea_hotels` database on that laptop, run the schema and seed files, set up `backend/.env`, and start the backend before opening the frontend.

## Hosting

The frontend and backend need to be hosted, and the backend needs a PostgreSQL database that is reachable from its host. Run the schema and seed files on that hosted database so the hotel records are available there.

Set `CLIENT_ORIGIN` in the backend environment to the hosted frontend's URL. In the frontend, create a `.env` file and set `VITE_API_URL` to the backend's base URL, for example `https://api.example.com`. Then build and deploy the frontend:

```env
VITE_API_URL=https://api.example.com
```

```bash
cd frontend
npm run build
```

For local development, leave `VITE_API_URL` unset; Vite uses the local backend proxy on port 5000.

## API Routes

- `GET /api/hotels`
- `GET /api/hotels/:id`
- `POST /api/hotels`
- `PUT /api/hotels/:id`
- `DELETE /api/hotels/:id`
