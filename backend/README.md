# School Admin Backend

Environment variables:

Copy `.env.example` to `.env` and set:

- `PORT` (default 5000)
- `MONGO_URI` (MongoDB Atlas connection string)
- `JWT_SECRET`
- `ORIGIN` (frontend dev URL)

Scripts:

- `npm run dev` — start dev server with tsx watch
- `npm run build` — compile TypeScript
- `npm start` — run compiled server

Base routes:

- `GET /health` — health check
- `POST /api/auth/login` — JWT login
- `CRUD /api/students` — students management
- `CRUD /api/teachers` — teachers management
- `GET/POST /api/fees` and `POST /api/fees/:id/mark-paid`
- `GET /api/reminders` and `POST /api/reminders/:id/send`