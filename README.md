# SLAM Fitness Club – MERN Starter

A responsive gym website starter using React, Vite, Express, Node.js and MongoDB.

## Requirements
- Node.js LTS
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- VS Code

## 1. Configure the backend

Open a terminal in the project root:

```bash
cd backend
npm install
```

Copy `.env.example` to a new file named `.env` and update the secret:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/slam_gym
JWT_SECRET=replace_this_with_a_long_random_secret
```

On Windows PowerShell, you can copy the example with:

```powershell
Copy-Item .env.example .env
```

Start the backend:

```bash
npm run dev
```

The server starts at `http://localhost:5000` after it connects to MongoDB.

## 2. Configure the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## 3. MongoDB installation on Windows

1. Visit https://www.mongodb.com/try/download/community
2. Choose Windows and the MSI package.
3. Run the installer and choose Complete.
4. Enable “Install MongoDB as a Service”.
5. Finish the installation.
6. Optional: install MongoDB Compass from https://www.mongodb.com/try/download/compass.
7. Connect Compass to `mongodb://127.0.0.1:27017`.

MongoDB creates the `slam_gym` database and its collections when the first user or booking is saved.

## 4. Express.js

Express is installed through npm in the backend; it does not require a separate Windows installer. The backend dependencies are installed by `npm install`.

## Features included
- Responsive landing page
- Program and sample membership plan display
- User registration and login
- Password hashing with bcryptjs
- JWT-protected profile and booking APIs
- Session booking and member booking list

## Notes
- Membership prices are demonstration data. Payments and membership activation are not implemented.
- This starter does not include an admin panel.
- Before public deployment, configure production CORS, HTTPS, secure token storage/cookies, rate limiting, input validation and a strong secret.
- Never commit `.env` or production secrets to GitHub.
