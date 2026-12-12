# Nutrify Frontend

A React + Vite frontend starter for the Nutrify Express/MongoDB API.

## Run it

The backend runs at `http://localhost:3000`. Start it in one terminal:

```bash
cd C:\Users\Kishore\Downloads\nutrify2
npm start
```

In another terminal, start the frontend:

```bash
cd "C:\Users\Kishore\Downloads\new nutrigy\nutrify-frontend"
npm install
npm run dev
```

Open the URL shown by Vite (usually http://localhost:5173).
The frontend `.env` sets `VITE_API_URL=http://localhost:3000`; restart Vite after changing it.

## Backend endpoints used

- `POST /api/users/register`
- `POST /api/users/login`
- `GET /api/foods/foods`
- `GET /api/foods/search/:name`
- `POST /api/foods/addNewfood` (admin)
- `POST /api/tracks/addfoodTrack`
- `GET /api/tracks/mytrack/:id`
- `GET /api/tracks/mytrack/:id/:date`

## API requirements

- Registration sends `name`, `Age`, `email`, `password`, `height`, and `weight`. All six fields are required by the backend.
- Login returns a `token` and a safe `user` object. The frontend stores the token and sends it as `Authorization: Bearer <token>` for protected routes.
- Adding a food requires every field defined in the backend food schema. The frontend maps its Carbohydrates field to `carbs`.
- Track requests use the authenticated user's ID from the token; the backend ignores any client-supplied user ID.

Do not put your MongoDB URI or JWT signing secret in the frontend `.env`. Only the public backend base URL belongs here.
