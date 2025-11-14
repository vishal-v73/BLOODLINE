# BloodLine - Blood Donor Management System

A modern web application for managing blood donors and connecting them with those in need.

## Project Structure

```
bloodline/
├── backend/                 # Backend server code
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   └── types/         # TypeScript types
│   └── package.json
│
├── src/                    # Frontend source code
│   ├── components/         # React components
│   │   ├── ui/            # Reusable UI components
│   │   └── ...            # Feature components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions and API client
│   ├── types/             # TypeScript types
│   └── App.tsx            # Root component
│
├── public/                 # Static files
├── .env                    # Environment variables
└── package.json
```

## Features

- **Authentication System** 🔐
  - Sign up with email verification
  - Secure login with JWT tokens
  - Password reset via email
  - Protected routes for donors and search
  - Session management with localStorage
  
- Search donors by blood group and location
- Register as a donor
- Real-time donor availability status
- Modern, responsive UI
- TypeScript support
- MongoDB database

## Getting Started

### 📚 Documentation

- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Complete system overview and architecture
- **[AUTH_SETUP_GUIDE.md](./AUTH_SETUP_GUIDE.md)** - Detailed authentication setup and API reference
- **[QUICK_START_TESTING.md](./QUICK_START_TESTING.md)** - Testing guide with step-by-step scenarios

### 🚀 Quick Start

1. Install dependencies:
   ```bash
   npm install        # Frontend dependencies
   cd backend && npm install  # Backend dependencies
   ```

2. Set up environment variables:
   - Copy `backend/.env.example` to `backend/.env`
   - Update MongoDB URI and email credentials
   - Set JWT_SECRET to a secure random string

3. Start MongoDB:
   ```bash
   mongod  # or use Docker: docker run -d -p 27017:27017 mongo
   ```

4. Start the development servers:
   ```bash
   # Terminal 1 - Backend
   cd backend && npm run dev

   # Terminal 2 - Frontend
   npm run dev
   ```

5. Open browser to `http://localhost:5173`

## Technologies Used

- Frontend:
  - React
  - TypeScript
  - Tailwind CSS
  - Vite

- Backend:
  - Node.js
  - Express
  - MongoDB
  - Mongoose

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request
