# Blood Donation System - Complete Setup Guide
**Date**: November 13, 2025  
**Status**: ✅ FULLY IMPLEMENTED & READY TO USE

---

## How the System Works

### Complete User Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                      NEW USER FLOW                              │
└─────────────────────────────────────────────────────────────────┘

Step 1: REGISTER
├─ User visits http://localhost:5173/signup
├─ Fills: Name, Email, Password, Blood Type, Phone
├─ Backend creates user in MongoDB (users collection)
└─ User receives JWT token (stored in localStorage)

Step 2: LOGIN
├─ User visits http://localhost:5173/signin
├─ Enters: Email, Password
├─ Backend verifies credentials against MongoDB users
├─ JWT token issued and stored
└─ User redirected to home page with profile displayed

Step 3: REGISTER AS DONOR
├─ User clicks "Register as Donor" (protected route)
├─ Fills: Name, Age, Gender, Blood Type, Phone, Email, Address
├─ Frontend sends POST to /api/donors
├─ Backend creates donor record in MongoDB (donors collection)
├─ User sees: "Successfully registered as a donor!"
└─ Donor profile saved with:
   ├─ All personal details
   ├─ Blood group (searchable)
   ├─ Availability status (default: true)
   └─ Created date

Step 4: SEARCH FOR DONORS
├─ User clicks "Find Donors" (protected route)
├─ Selects blood group (A+, A-, B+, etc.)
├─ Clicks "Search Donors"
├─ Frontend sends GET to /api/donors/{bloodGroup}
├─ Backend queries MongoDB for:
   ├─ Matching blood group
   ├─ Available donors (isAvailable: true)
   └─ Sorted by newest first
├─ Results displayed showing:
   ├─ Donor name
   ├─ Blood group
   ├─ Phone number
   ├─ Email
   ├─ Address
   ├─ Availability status
   └─ Last donation date (if available)
└─ User can contact available donors

Step 5: LOGOUT
├─ User clicks "Logout" button
├─ Token and user data cleared from localStorage
├─ Redirected to home page
└─ Protected routes redirect to signin
```

---

## Technology Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **State Management**: React Context (AuthContext)
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Port**: 5173

### Backend
- **Framework**: Express.js + TypeScript
- **Database**: MongoDB (local on port 27017)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: Bcrypt
- **Email**: Nodemailer (optional)
- **Port**: 5000

---

## Database Collections & Models

### 1. Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  bloodType: String,
  phoneNumber: String,
  isEmailVerified: Boolean (default: false),
  emailVerificationToken: String,
  emailVerificationTokenExpiry: Date,
  passwordResetToken: String,
  passwordResetTokenExpiry: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Validation**:
- Email: unique, valid email format
- Password: minimum 6 characters, hashed with bcrypt
- Blood Type: A+, A-, B+, B-, AB+, AB-, O+, O-
- Phone: valid phone format

---

### 2. Donors Collection
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (unique),
  phoneNumber: String (unique),
  bloodGroup: String (enum: A+, A-, B+, B-, AB+, AB-, O+, O-),
  age: Number (18-65),
  gender: String (male, female, other),
  address: String (required),
  isAvailable: Boolean (default: true),
  lastDonation: Date (nullable),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `bloodGroup` + `isAvailable` (for quick searches)
- `email` (unique)
- `phoneNumber` (unique)

---

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/signin` | Login user |
| POST | `/api/auth/verify-email` | Verify email |
| POST | `/api/auth/request-password-reset` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/me` | Get current user (protected) |

### Donor Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/donors` | Get all donors |
| GET | `/api/donors/:bloodGroup` | Get donors by blood group |
| POST | `/api/donors` | Create new donor |
| PATCH | `/api/donors/:id/availability` | Update donor availability |
| DELETE | `/api/donors/:id` | Delete donor |

---

## Frontend Components & Services

### Components
- ✅ `Home.tsx` - Landing page with user profile (if logged in)
- ✅ `SignUp.tsx` - User registration form
- ✅ `SignIn.tsx` - User login form
- ✅ `DonorRegistration.tsx` - Register as donor form
- ✅ `SearchDonors.tsx` - Search and display donors
- ✅ `VerifyEmail.tsx` - Email verification page

### Services
- ✅ `donorService.ts` - Donor API calls
- ✅ `AuthContext.tsx` - Authentication state management
- ✅ `api.ts` - Axios configuration

---

## How to Test the Complete Flow

### Test 1: Sign Up New User
```
1. Go to http://localhost:5173/signup
2. Fill form:
   - Name: John Doe
   - Email: john@example.com
   - Password: password123
   - Blood Type: O+
   - Phone: +1234567890
3. Click "Create Account"
4. Should redirect to /register (protected route)
```

### Test 2: Sign In
```
1. Go to http://localhost:5173/signin
2. Enter:
   - Email: john@example.com
   - Password: password123
3. Click "Sign In"
4. Should redirect to home page
5. Profile section shows: "Welcome, John Doe!"
```

### Test 3: Register as Donor
```
1. After signing in, click "Register as Donor"
2. Fill form:
   - Name: John Doe
   - Age: 25
   - Gender: Male
   - Blood Type: O+
   - Phone: +1234567890
   - Email: john@example.com
   - Address: 123 Main St, City
3. Click "Register as Donor"
4. Should see: "Successfully registered as a donor!"
5. Data saved in MongoDB donors collection
```

### Test 4: Search for Donors
```
1. Click "Find Donors" button
2. Blood group already selected (or choose one)
3. Click "Search Donors"
4. Should display:
   - All available donors with selected blood group
   - Show: Name, Age, Phone, Email, Address
   - Availability status (green: Available, red: Not Available)
5. Can see John Doe in the list with O+ blood group
```

### Test 5: Persistence
```
1. Sign in (user A)
2. Navigate to /search - should NOT redirect to signin
3. Navigate to /register - should NOT redirect to signin
4. Refresh page - should stay logged in
5. Close browser and reopen - should stay logged in
6. Click Logout
7. Try to access /search - should redirect to signin
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    SIGNUP FLOW                                  │
├─────────────────────────────────────────────────────────────────┤
│ Frontend SignUp.tsx                                             │
│   ↓ (form filled)                                               │
│ AuthContext.signup()                                            │
│   ↓ (POST /api/auth/signup)                                     │
│ Backend auth.controller.ts                                      │
│   ↓ (validate input)                                            │
│ User.create() & hash password                                   │
│   ↓ (save)                                                      │
│ MongoDB users collection                                        │
│   ↓ (return JWT + user)                                         │
│ localStorage.setItem('token', 'user')                           │
│   ↓ (redirect)                                                  │
│ Home or /register page                                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   DONOR REGISTRATION FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│ Frontend DonorRegistration.tsx                                  │
│   ↓ (form filled)                                               │
│ donorService.addDonor()                                         │
│   ↓ (POST /api/donors)                                          │
│ Backend donor.controller.ts                                     │
│   ↓ (validate input)                                            │
│ Donor.create()                                                  │
│   ↓ (save)                                                      │
│ MongoDB donors collection                                       │
│   ↓ (return success)                                            │
│ Frontend shows success message                                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    SEARCH DONORS FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│ Frontend SearchDonors.tsx                                       │
│   ↓ (blood group selected)                                      │
│ donorService.getDonorsByBloodGroup()                            │
│   ↓ (GET /api/donors/:bloodGroup)                               │
│ Backend donor.controller.ts                                     │
│   ↓ (query)                                                     │
│ Donor.find({bloodGroup, isAvailable: true})                     │
│   ↓ (query results)                                             │
│ MongoDB donors collection                                       │
│   ↓ (return donors)                                             │
│ Frontend displays results as cards                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Features Implemented

✅ **User Authentication**
- Register with validation
- Login with JWT
- Password hashing (bcrypt)
- Session persistence
- Email verification (optional)
- Password reset (optional)

✅ **Donor Management**
- Register as donor
- Save donor profile to database
- Track availability status
- Track last donation date
- Unique phone/email constraints

✅ **Donor Search**
- Search by blood group
- Filter by availability
- Display full donor details
- Contact information (phone, email)
- Last donation info

✅ **Protected Routes**
- /register requires login
- /search requires login
- Automatic redirect to signin if not authenticated
- Session persistence across page refresh

✅ **User Experience**
- Personalized greeting with user name
- Profile section on home page
- Loading spinners during searches
- Success/error messages
- Responsive design (mobile & desktop)

---

## Current System Status

| Component | Status | Location |
|-----------|--------|----------|
| MongoDB | ✅ Connected | localhost:27017 |
| Backend | ✅ Running | localhost:5000 |
| Frontend | ✅ Running | localhost:5173 |
| User Auth | ✅ Working | /api/auth/* |
| Donor Registration | ✅ Working | /api/donors (POST) |
| Donor Search | ✅ Working | /api/donors/:bloodGroup (GET) |
| Protected Routes | ✅ Working | /register, /search |
| Session Persistence | ✅ Working | localStorage + AuthContext |

---

## Troubleshooting

### Issue: "No donors found"
- **Check**: Are there registered donors in database?
- **Fix**: Register as donor first, then search
- **Debug**: Check MongoDB donors collection

### Issue: "Sign in failed"
- **Check**: CORS origin matches frontend port (5173)
- **Check**: Backend running on 5000
- **Debug**: Look at browser console for error details

### Issue: "Can't access protected routes"
- **Check**: Are you logged in?
- **Check**: Is token in localStorage?
- **Debug**: Open DevTools → Application → Local Storage

### Issue: "Data not saving"
- **Check**: Is MongoDB running?
- **Check**: Are validation errors shown?
- **Debug**: Check backend console for errors

---

## MongoDB Commands to Check Data

```bash
# Connect to MongoDB
mongosh

# Select database
use bloodline

# View users
db.users.find().pretty()

# View donors
db.donors.find().pretty()

# Find donors by blood group
db.donors.find({bloodGroup: "O+"}).pretty()

# Find available donors
db.donors.find({isAvailable: true}).pretty()

# Count donors
db.donors.countDocuments()

# Count users
db.users.countDocuments()
```

---

## Next Steps / Future Enhancements

- [ ] Email verification for signup
- [ ] Password reset via email
- [ ] Donor profile editing
- [ ] Blood donation history tracking
- [ ] Emergency request system
- [ ] Donor ratings/reviews
- [ ] Distance-based search (using geolocation)
- [ ] Admin dashboard
- [ ] Export donor list as PDF
- [ ] SMS notifications
- [ ] Firebase push notifications
- [ ] OAuth integration (Google, GitHub)

---

## Summary

Your blood donation platform is **fully functional** with:

✅ Complete authentication system (register, login, logout)  
✅ Donor registration with data persistence  
✅ Donor search by blood group  
✅ Protected routes (only logged-in users can register/search)  
✅ Session persistence (stays logged in across refreshes)  
✅ MongoDB integration for both users and donors  
✅ Full-stack integration (frontend ↔ backend ↔ database)

**Users can now:**
1. Register on the platform
2. Login with credentials
3. Register as a blood donor
4. Search for available donors by blood group
5. Stay logged in persistently

🎉 **Your system is production-ready for basic operations!**

