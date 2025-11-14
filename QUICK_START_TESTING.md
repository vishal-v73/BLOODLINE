# 🧪 Quick Start Testing Guide

## ✅ Prerequisites Checklist

- [x] Backend server running on port 5000 (`npm run dev` in backend folder)
- [x] MongoDB running on localhost:27017
- [ ] Frontend dev server running on port 5173 (`npm run dev` from project root)
- [ ] Gmail configured in backend/.env (EMAIL_USER and EMAIL_PASSWORD)

## 🚀 Quick Start

### 1. Start Frontend Dev Server

```bash
# From project-BL directory (project root)
npm run dev
```

Expected output:
```
VITE v5.0.0  ready in 1234 ms

➜  Local:   http://localhost:5173/
```

### 2. Verify Both Servers are Running

**Backend Check:**
- Open: http://localhost:5000/api/auth/me
- Should show: 401 Unauthorized (no token) - this is GOOD ✅

**Frontend Check:**
- Open: http://localhost:5173/
- Should see: Bloodline landing page with hero section ✅

---

## 📋 Test Scenario 1: Sign Up → Verify Email → Sign In

### Step 1: Sign Up
1. Navigate to http://localhost:5173/signup
2. Fill in the form:
   ```
   Name: Test User
   Email: testuser123@gmail.com (use YOUR email for testing)
   Password: TestPass123
   Blood Type: O+
   Phone: +1 (555) 123-4567
   ```
3. Click "Sign Up"
4. **Expected:** Page shows success or redirects to /register (means signup worked)

### Step 2: Verify Email
1. Check your email inbox (testuser123@gmail.com)
2. Look for email from "noreply@bloodline.com" with subject about email verification
3. Click the verification link in the email
4. **Expected:** Browser shows "Email verified successfully!" and redirects to /signin
5. **Wait 3 seconds** for auto-redirect to sign in page

### Step 3: Sign In
1. You should now be on http://localhost:5173/signin
2. Enter credentials:
   ```
   Email: testuser123@gmail.com
   Password: TestPass123
   ```
3. Click "Sign In"
4. **Expected:** Redirected to /search page (protected route)
5. **Verify:** 
   - Navigation bar shows your name instead of "Sign In" button
   - "Emergency Request" button visible (bottom right)

---

## 🔐 Test Scenario 2: Forgot Password → Reset Password

### Step 1: Request Password Reset
1. From http://localhost:5173/signin, click "Forgot Password?"
2. Enter email: testuser123@gmail.com
3. Click "Send Reset Link"
4. **Expected:** Success message "Password reset link sent..."

### Step 2: Receive Reset Email
1. Check email inbox for password reset email
2. Click the reset link in the email
3. **Expected:** Redirected to /reset-password with token and email in URL

### Step 3: Reset Password
1. On reset password page, enter:
   ```
   New Password: NewTestPass456
   Confirm Password: NewTestPass456
   ```
2. Click "Reset Password"
3. **Expected:** Success message and redirect to /signin

### Step 4: Sign In with New Password
1. Enter credentials:
   ```
   Email: testuser123@gmail.com
   Password: NewTestPass456
   ```
2. Click "Sign In"
3. **Expected:** Successfully signed in again

---

## 🔒 Test Scenario 3: Protected Routes

### Test 1: Access Protected Route Without Login
1. **Clear browser localStorage:**
   - Open DevTools (F12)
   - Application → Local Storage → Delete all entries
   - Refresh page
2. Navigate to http://localhost:5173/search
3. **Expected:** Redirected to /signin (because not authenticated)

### Test 2: Access Protected Route After Login
1. Sign in with your test account
2. Navigate to http://localhost:5173/search
3. **Expected:** Page loads (DonorRegistration component)
4. Navigate to http://localhost:5173/register
5. **Expected:** Page loads (SearchDonors component)

---

## 👤 Test Scenario 4: Logout

1. While logged in, click "Logout" button in top navigation
2. **Expected:** 
   - Redirected to home page
   - Navigation shows "Sign In" and "Sign Up" buttons
   - localStorage cleared
3. Try accessing /search
4. **Expected:** Redirected to /signin

---

## 🧪 Manual API Testing with cURL or Postman

### Test Backend API Directly

**Sign Up:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "bloodType": "O+",
    "phoneNumber": "+1234567890"
  }'
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "abc123...",
    "name": "John Doe",
    "email": "john@example.com",
    "bloodType": "O+",
    "phoneNumber": "+1234567890",
    "isEmailVerified": false
  }
}
```

**Sign In:**
```bash
curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Get Current User (Protected):**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 🐛 Debugging Tips

### Check Browser Console
- Open DevTools (F12)
- Console tab shows API errors
- Check for CORS errors if backend API calls fail

### Check localStorage
- Open DevTools (F12)
- Application → Local Storage
- Should see `token` and `user` keys after login
- Check token format (should be JWT starting with `eyJ...`)

### Check Backend Logs
- In terminal where `npm run dev` is running
- Should see API request logs
- Watch for errors in password hashing or email sending

### Check Email
- Verify emails going to spam folder
- Make sure Gmail 2FA is enabled
- Verify app password is correct (no spaces)

---

## ✅ Success Criteria

Your authentication system is working correctly if:

- ✅ Can sign up with new email
- ✅ Receive verification email
- ✅ Verification email link works
- ✅ Can sign in after verification
- ✅ Protected routes accessible when logged in
- ✅ Protected routes redirect to /signin when logged out
- ✅ Can request password reset
- ✅ Receive password reset email
- ✅ Can reset password and sign in with new password
- ✅ Logout clears session and navigation updates
- ✅ Navigation bar shows username when logged in
- ✅ Emergency button visible only when logged in

---

## 🆘 Common Issues & Solutions

### "Email not sending"
**Issue:** Trying to verify email or reset password but no email received

**Solutions:**
1. Check `EMAIL_USER` and `EMAIL_PASSWORD` in backend/.env are correct
2. Gmail must have 2-Step Verification enabled
3. Must use Gmail **app password**, not regular password
4. App password should have no spaces
5. Check spam/junk folder
6. Check backend logs for email errors

**Test Email:**
Add this to `backend/src/server.ts` temporarily:
```typescript
import { sendEmail } from './services/emailService';

// Add after connectDB() call:
sendEmail({
  to: 'your-email@example.com',
  subject: 'Test Email',
  html: '<h1>If you see this, email works!</h1>'
}).catch(err => console.error('Email test failed:', err));
```

### "Cannot access protected routes"
**Issue:** Getting redirected to /signin even after logging in

**Solutions:**
1. Check token is stored in localStorage (DevTools → Application)
2. Check token format (should start with `eyJ`)
3. Check JWT_SECRET in backend/.env is set
4. Clear localStorage and log in again
5. Check backend logs for authentication errors

### "MongoDB connection failed"
**Issue:** Backend shows MongoDB connection error

**Solutions:**
1. Make sure MongoDB is running: `mongod` or `docker run -d -p 27017:27017 mongo`
2. Check MONGODB_URI in backend/.env is correct
3. On Windows, MongoDB might need to be started separately
4. Check port 27017 is accessible

### "CORS Error from frontend"
**Issue:** Frontend API calls fail with CORS error

**Solutions:**
1. Check backend is running on port 5000
2. Check backend CORS is configured for http://localhost:5173
3. Check request headers include Content-Type: application/json
4. Try clearing browser cache and cookies

---

## 📞 Quick Reference

| Action | URL |
|--------|-----|
| Landing Page | http://localhost:5173/ |
| Sign Up | http://localhost:5173/signup |
| Sign In | http://localhost:5173/signin |
| Forgot Password | http://localhost:5173/forgot-password |
| Search (Protected) | http://localhost:5173/search |
| Register (Protected) | http://localhost:5173/register |
| **Backend** | http://localhost:5000 |
| **API Base** | http://localhost:5000/api |
| **Auth Endpoints** | http://localhost:5000/api/auth/* |

---

**Ready to test?** Start the frontend server and visit http://localhost:5173! 🚀
