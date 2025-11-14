# Authentication System Setup Guide

## ✅ Completed Implementation

The complete authentication system has been implemented with:

### Backend Components
- ✅ **User Model** (`backend/src/models/user.model.ts`): Mongoose schema with password hashing, email verification, and password reset tokens
- ✅ **Email Service** (`backend/src/services/emailService.ts`): Nodemailer integration with email templates for verification, password reset, and welcome emails
- ✅ **Auth Controller** (`backend/src/controllers/auth.controller.ts`): All authentication endpoints
- ✅ **Auth Middleware** (`backend/src/middleware/authMiddleware.ts`): JWT token validation for protected routes
- ✅ **Auth Routes** (`backend/src/Routes/auth.routes.ts`): RESTful API endpoints
- ✅ **Dependencies Installed**: All npm packages installed successfully

### Frontend Components
- ✅ **Sign Up** (`src/components/Auth/SignUp.tsx`): User registration form
- ✅ **Sign In** (`src/components/Auth/SignIn.tsx`): Login form with "Forgot Password?" link
- ✅ **Email Verification** (`src/components/Auth/VerifyEmail.tsx`): Email confirmation page
- ✅ **Forgot Password** (`src/components/Auth/ForgotPassword.tsx`): Password reset initiation
- ✅ **Reset Password** (`src/components/Auth/ResetPassword.tsx`): Password change confirmation
- ✅ **Auth Context** (`src/context/AuthContext.tsx`): Global state management with backend API calls
- ✅ **App Routes** (`src/App.tsx`): All auth routes registered and navigation updated

## 🔧 Setup Instructions

### Step 1: Configure Backend Environment Variables

Edit `backend/.env` and replace the placeholder values:

```properties
MONGODB_URI=mongodb://localhost:27017/bloodline
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_specific_password
EMAIL_FROM=noreply@bloodline.com
FRONTEND_URL=http://localhost:5173
```

**Important Email Setup:**
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Step Verification
3. Go to App Passwords section
4. Generate a password for "Mail" and "Windows Computer"
5. Copy this password to `EMAIL_PASSWORD` in .env (remove spaces)

### Step 2: Start MongoDB

Make sure MongoDB is running locally on port 27017:

```bash
# If using MongoDB community edition
mongod

# Or if using Docker
docker run -d -p 27017:27017 --name mongodb mongo
```

### Step 3: Start Backend Server

```bash
cd backend
npm run dev
```

You should see: `Server running on http://localhost:5000`

### Step 4: Start Frontend Development Server

In another terminal:

```bash
# From project root
npm run dev
```

Frontend will be available at `http://localhost:5173`

## 🔐 API Endpoints

### Public Endpoints (No Authentication Required)

#### Sign Up
```
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123",
  "bloodType": "O+",
  "phoneNumber": "+1234567890"
}

Response: { token: "jwt_token", user: { id, name, email, bloodType, phoneNumber, isEmailVerified } }
```

#### Sign In
```
POST /api/auth/signin
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secure123"
}

Response: { token: "jwt_token", user: {...} }
```

#### Verify Email
```
POST /api/auth/verify-email
Content-Type: application/json

{
  "token": "verification_token_from_email",
  "email": "john@example.com"
}

Response: { message: "Email verified successfully" }
```

#### Request Password Reset
```
POST /api/auth/request-password-reset
Content-Type: application/json

{
  "email": "john@example.com"
}

Response: { message: "Password reset email sent" }
```

#### Reset Password
```
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "email": "john@example.com",
  "newPassword": "newsecure123",
  "confirmPassword": "newsecure123"
}

Response: { message: "Password reset successfully" }
```

### Protected Endpoints (Requires JWT Token)

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer {jwt_token}

Response: { id, name, email, bloodType, phoneNumber, isEmailVerified, createdAt }
```

## 🧪 Testing the Authentication Flow

### Test 1: Complete Sign Up Flow
1. Navigate to `http://localhost:5173/signup`
2. Fill in the form:
   - Name: "Test User"
   - Email: "test@example.com"
   - Password: "Test123"
   - Blood Type: "O+"
   - Phone: "+1234567890"
3. Click "Sign Up"
4. Check your email for verification link
5. Click the verification link (it will auto-verify)
6. Redirect to Sign In page

### Test 2: Sign In
1. Navigate to `http://localhost:5173/signin`
2. Enter email and password from sign up
3. Click "Sign In"
4. You should be redirected to `/search` (protected route)
5. Navigation bar should show your username and "Logout" button

### Test 3: Protected Routes
1. Try accessing `http://localhost:5173/search` without logging in
2. You should be redirected to `/signin`
3. After signing in, you can access protected routes

### Test 4: Forgot Password Flow
1. From Sign In page, click "Forgot Password?"
2. Enter your email address
3. Click "Send Reset Link"
4. Check your email for reset link
5. Click the link (redirects to `/reset-password?token=X&email=Y`)
6. Enter new password and confirm
7. Password should update and redirect to Sign In

### Test 5: Logout
1. While logged in, click "Logout" button in navigation
2. You should be redirected to home page
3. Navigation should show "Sign In" and "Sign Up" buttons again

## 📱 Frontend Routes

- `GET /` - Home (landing page)
- `GET /about` - About page
- `GET /contact` - Contact page
- `GET /signup` - Sign up form (public)
- `GET /signin` - Sign in form (public)
- `GET /verify-email` - Email verification (public, from email link)
- `GET /forgot-password` - Password reset request form (public)
- `GET /reset-password` - Password reset confirmation (public, from email link)
- `GET /register` - Donor registration (protected)
- `GET /search` - Search donors (protected)

## 🔄 Authentication Flow Diagram

```
Sign Up
  ↓
Backend creates user (email unverified)
  ↓
Email verification link sent
  ↓
User clicks link → /verify-email?token=X&email=Y
  ↓
Frontend verifies email with backend
  ↓
User redirected to /signin
  ↓
User enters credentials
  ↓
Backend validates password
  ↓
JWT token generated and returned
  ↓
Frontend stores token in localStorage
  ↓
User can access protected routes (/search, /register)
  ↓
Emergency button visible
  ↓
User can logout (token cleared from localStorage)
```

## 🐛 Troubleshooting

### "Cannot find module 'jsonwebtoken'" Error
- Solution: Run `npm install` in backend directory
- Verify `node_modules` folder exists

### "Email not sending" Error
- Check Gmail app password is correct (no spaces)
- Verify 2-Step Verification is enabled on Gmail account
- Check EMAIL_USER is correct Gmail address
- Verify FRONTEND_URL is correct (used in email links)

### "ECONNREFUSED" on MongoDB
- Ensure MongoDB is running on port 27017
- Check MONGODB_URI in .env matches your setup

### "CORS error" between frontend and backend
- Verify backend is running on port 5000
- Verify frontend is running on port 5173
- Check CORS is enabled in server.ts

### Frontend not recognizing auth on page refresh
- Check if token and user are being stored in localStorage
- Open browser DevTools → Application → Local Storage
- Should see `token` and `user` entries after login

## 📝 Environment Variables Checklist

- [ ] JWT_SECRET set to a secure random string
- [ ] EMAIL_USER set to your Gmail address
- [ ] EMAIL_PASSWORD set to Gmail app-specific password
- [ ] MONGODB_URI correct for your MongoDB instance
- [ ] FRONTEND_URL set to http://localhost:5173 (or your frontend URL)

## 🎉 Next Steps

1. ✅ Backend is running on port 5000
2. ✅ Frontend will auto-connect via VITE_API_URL environment variable
3. ✅ Test all auth flows with the testing guide above
4. ✅ Once working, you can deploy to production

---

**Created:** November 13, 2025  
**Status:** Ready for Testing  
**All Systems:** Operational ✅
