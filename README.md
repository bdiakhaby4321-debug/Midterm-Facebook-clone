# Boubsbook

A Facebook-inspired social network built with React + Express + MongoDB.

## Stack

- **Frontend**: React (Vite) → deployed on Vercel
- **Backend**: Express.js (Node) → deployed on Render
- **Database**: MongoDB Atlas (free M0 tier)
- **Auth**: JWT + bcrypt, roles: user / admin

## Local Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env   # fill in your MONGO_URI and JWT_SECRET
npm run dev            # runs on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env   # set VITE_API_URL=http://localhost:5000/api
npm run dev            # runs on http://localhost:5173
```

## Deployment

### MongoDB Atlas
1. Create free account at https://cloud.mongodb.com
2. Create a free M0 cluster
3. Go to Connect → Drivers → copy the connection string
4. Replace `<username>` and `<password>` in the string

### Backend → Render
1. Push your `server/` folder to a GitHub repo
2. Create a new Web Service on https://render.com
3. Set build command: `npm install`
4. Set start command: `node index.js`
5. Add environment variables:
   - `MONGO_URI` = your Atlas connection string
   - `JWT_SECRET` = a long random string
   - `CLIENT_URL` = your Vercel frontend URL (after deploying frontend)

### Frontend → Vercel
1. Push your `client/` folder to GitHub
2. Import the repo on https://vercel.com
3. Add environment variable:
   - `VITE_API_URL` = your Render backend URL + `/api`
      e.g. `https://boubsbook-api.onrender.com/api`

## API Endpoints

### Auth
- `POST /api/auth/register` — { username, email, password }
- `POST /api/auth/login` — { email, password }

### Posts (requires JWT)
- `GET /api/posts` — get all posts
- `POST /api/posts` — create post { content, image? }
- `DELETE /api/posts/:id` — delete post
- `PUT /api/posts/:id/like` — like/unlike
- `POST /api/posts/:id/comments` — add comment { content }

### Friends (requires JWT)
- `POST /api/friends/request/:id` — send friend request
- `GET /api/friends/requests` — get incoming requests
- `PUT /api/friends/accept/:id` — accept request
- `PUT /api/friends/reject/:id` — reject request

### Users (requires JWT)
- `GET /api/users/:id` — get profile + posts
- `PUT /api/users/:id` — update own profile
- `GET /api/users?search=name` — search users

### Admin (requires JWT + admin role)
- `GET /api/admin/stats` — total users & posts
- `GET /api/admin/users` — list all users
- `DELETE /api/admin/users/:id` — delete user
- `PUT /api/admin/users/:id/role` — change role
- `DELETE /api/admin/posts/:id` — delete any post

## Create First Admin
Register normally, then in MongoDB Atlas open the `users` collection,
find your user and change `role` from `"user"` to `"admin"`.
