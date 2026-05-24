# Ichgram

Ichgram is a full-stack Instagram-style social media application built with React, TypeScript, Express, MongoDB, Cloudinary, and Socket.IO. It includes user authentication, image posts, profiles, follows, likes, comments, search, notifications, and direct messages.

## Features

- User registration, login, session restore, and password reset flow
- Protected feed, profile, explore, search, create post, messages, and notifications pages
- Image upload for posts and avatars through Cloudinary
- Post captions, editing, deletion, likes, and comments
- Public user profiles with followers and following lists
- User search by username and full name
- Real-time-ready notifications and direct messages using Socket.IO
- Cursor-based feed pagination
- REST API with a consistent success/error response format

## Tech Stack

**Client**

- React 19
- TypeScript
- Vite
- React Router
- Redux Toolkit
- React Hook Form
- Socket.IO Client
- CSS Modules

**Server**

- Node.js
- Express 5
- TypeScript
- MongoDB with Mongoose
- JSON Web Tokens
- Cloudinary
- Multer
- Socket.IO

## Project Structure

```text
.
├── client/          # React + Vite frontend
├── server/          # Express + MongoDB API
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database URL
- Cloudinary account for image uploads

### 1. Clone the repository

```bash
git clone <repository-url>
cd ichgram
```

### 2. Configure the server environment

Create `server/.env` from the example file:

```bash
cp server/.env.example server/.env
```

Update the values:

```env
PORT=3000
NODE_ENV=development
MONGO_URL=mongodb://localhost:27017/instaclone
JWT_SECRET=your_jwt_secret_key_here_change_in_production
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
CLIENT_URL=http://localhost:5173
```

### 3. Install dependencies

Install server dependencies:

```bash
cd server
npm install
```

Install client dependencies:

```bash
cd ../client
npm install
```

### 4. Run the app locally

Start the API server:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

The app will be available at:

- Client: `http://localhost:5173`
- API: `http://localhost:3000`

By default, the client sends API requests to `http://localhost:3000/api`. You can override this with a client environment variable:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Docker

The project includes a Docker Compose setup for the client and server:

```bash
docker compose up --build
```

Make sure `server/.env` exists before starting the containers. The current compose file expects an external MongoDB connection through `MONGO_URL`.

## Available Scripts

### Client

```bash
npm run dev       # Start Vite development server
npm run build     # Build the frontend for production
npm run lint      # Run ESLint
npm run preview   # Preview the production build
```

### Server

```bash
npm run dev       # Start the API in watch mode
npm run build     # Compile TypeScript to dist
```

## API Overview

The API is served under `/api` and returns responses in this format:

```json
{
  "success": true,
  "data": {}
}
```

Errors use:

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE"
  }
}
```

Main API groups:

- `/api/auth` - authentication and password reset
- `/api/users` - profiles, avatar upload, user lists
- `/api/posts` - feed, post details, create/update/delete posts
- `/api/comments` - comment actions
- `/api/likes` - generic like toggling
- `/api/follows` - follow/unfollow and follow lists
- `/api/search` - user search
- `/api/notifications` - notifications and unread counts
- `/api/messages` - conversations, messages, unread counts

See [`server/README.md`](server/README.md) for detailed endpoint documentation.

## License

This project is licensed under the ISC License.
