# Organization & Donor Management Feature

## What Changed

### ✅ Backend Changes Applied

1. **User Model** (`backend/src/models/user.model.ts`)
   - Added `accountType` field: 'individual' | 'organization'
   - Added `orgName`: Organization name
   - Added `orgType`: Organization type (School, Hospital, NGO, etc.)

2. **Auth Controller** (`backend/src/controllers/auth.controller.ts`)
   - Signup now accepts `accountType`, `orgName`, `orgType`
   - Validates account type (must be 'individual' or 'organization')
   - Returns organization details in signup and signin responses

3. **Donor Model** (`backend/src/models/donor.model.ts`)
   - Added `createdBy` field: Reference to User who created the donor
   - Added `organizationName`: Stores organization name if created by org account

4. **Donor Controller** (`backend/src/controllers/donor.controller.ts`)
   - Requires authentication for creating, updating, or deleting donors
   - Associates each donor with the authenticated user
   - **Enforces one-donor rule**: Individual accounts can only create 1 donor record
   - **Allows multiple donors**: Organization accounts can create multiple donor records
   - Automatically stores `organizationName` when org account creates donor

5. **Donor Routes** (`backend/src/Routes/donor.routes.ts`)
   - Protected routes with `authMiddleware` for:
     - POST `/api/donors` (create)
     - PATCH `/api/donors/:id/availability` (update)
     - DELETE `/api/donors/:id` (delete)

### ✅ Frontend Changes Applied

1. **API Client** (`src/lib/api.ts`)
   - Added request interceptor to automatically include `Authorization: Bearer {token}` header
   - This allows protected backend routes to verify user identity

2. **Auth Context** (`src/context/AuthContext.tsx`)
   - Updated `User` interface to include `accountType`, `orgName`, `orgType`
   - Updated `signup()` method signature to accept organization parameters
   - Stores and retrieves organization info from localStorage

3. **SignUp Component** (`src/components/Auth/SignUp.tsx`)
   - Added Account Type selection: Individual vs Organization
   - Radio buttons to choose account type
   - Conditional fields that appear when "Organization" is selected:
     - Organization Name (required for orgs)
     - Organization Type (optional: School, Hospital, NGO, etc.)
   - Updated form submission to pass all new fields to signup()

4. **Home Component** (`src/components/Home.tsx`)
   - Shows organization name instead of personal name for org accounts
   - Displays organization type badge (e.g., 🏢 School)
   - Availability toggle still works for all users

5. **DonorCard Component** (`src/components/DonorCard.tsx`)
   - Shows organization name if donor was created by org account (🏢 prefix)
   - Shows "Registered by: {name}" for org donors
   - Shows personal name and age for individual donors

---

## How to Test

### Test 1: Create Individual Account & Register as Donor

**Steps:**
1. Go to http://localhost:5173/signup
2. Choose "👤 Individual"
3. Fill in:
   - Full Name: John Doe
   - Email: john.individual@test.com
   - Password: password123
   - Blood Type: O+
   - Phone: +91 9999999991
4. Click "Create Account" → Should redirect to home
5. Go to /register → Fill in donor details → Click "Register as Donor"
6. **Expected Result**: Success message, donor saved

**Verify one-donor rule:**
7. Try to register as donor again
8. **Expected Error**: "Individual users can only register one donor record"

---

### Test 2: Create Organization Account & Register Multiple Donors

**Steps:**
1. Go to http://localhost:5173/signup
2. Choose "🏢 Organization"
3. Fill in:
   - Full Name: Blood Drive Coordinator
   - Email: bloodbank@school.com
   - Password: password123
   - Blood Type: AB+
   - Phone: +91 8888888881
   - **Organization Name**: Govt School #1
   - **Organization Type**: School
4. Click "Create Account" → Should redirect to home
5. **Verify home page shows**:
   - "Welcome, Govt School #1!" (not the coordinator name)
   - 🏢 School badge

**Register First Donor:**
6. Go to /register → Fill donor #1:
   - Name: Ramesh Kumar
   - Age: 25
   - Gender: Male
   - Blood Type: O+
   - Phone: 7777777771
   - Email: ramesh@test.com
   - Address: School Campus
7. Click "Register as Donor" → Success
8. **Verify**: Donor saved to database

**Register Second Donor (Should work - org can create multiple):**
9. Go to /register again → Fill donor #2:
   - Name: Priya Sharma
   - Age: 22
   - Gender: Female
   - Blood Type: A+
   - Phone: 7777777772
   - Email: priya@test.com
   - Address: School Campus
10. Click "Register as Donor" → Should succeed ✅
11. **Expected**: Organization can create unlimited donors (as long as phone/email unique)

---

### Test 3: Verify Donor Search Shows Organization Name

**Steps:**
1. Go to /search as the organization account
2. Select "O+" blood group
3. Click "Search Donors"
4. **Expected**:
   - Find Ramesh's donor card
   - Shows: "🏢 Govt School #1" (org name, not Ramesh's personal name)
   - Shows: "Registered by: Ramesh Kumar"
   - Shows: Age info, phone, email, address, availability toggle
5. Logout and login as individual account
6. Go to /search, search for O+
7. **Expected**:
   - Find John's donor card
   - Shows: "John Doe" (personal name, not org)
   - Shows: "Age: 25 years"
   - Shows same contact info

---

### Test 4: Verify Availability Toggle Works for Both

**Steps (Individual):**
1. Login as individual (john.individual@test.com)
2. Go to home page
3. See the availability toggle (green "ON" switch)
4. Click toggle → Should turn red/OFF
5. Go to /search, search for O+
6. **Expected**: John's donor no longer appears in results (isAvailable = false)
7. Toggle back ON → Donor appears again

**Steps (Organization):**
1. Login as organization (bloodbank@school.com)
2. Go to home page
3. Click toggle for Ramesh's availability
4. Go to /search, search for O+
5. **Expected**: Ramesh's card disappears from search results

---

### Test 5: Verify Auth-Protected Routes

**Steps:**
1. Open browser DevTools → Network tab
2. As logged-in user, go to /register
3. Fill and submit donor form
4. In Network tab, find the POST request to `/api/donors`
5. Click the request → Headers tab
6. **Expected**: Authorization header shows `Bearer {token}`
7. Logout
8. Clear localStorage
9. Try to access /register
10. **Expected**: Redirected to signin (protected route)
11. Try to manually POST to `/api/donors` without token using curl/Postman
12. **Expected Error**: 401 - "Authentication required to register a donor"

---

## Database Queries to Verify Data

### Check Users Created

```bash
mongosh
use bloodline
db.users.find().pretty()
```

**Expected output includes**:
```json
{
  _id: ObjectId("..."),
  name: "Blood Drive Coordinator",
  email: "bloodbank@school.com",
  bloodType: "AB+",
  phoneNumber: "+91 8888888881",
  accountType: "organization",
  orgName: "Govt School #1",
  orgType: "School",
  ...
}
```

### Check Donors with Organization Name

```bash
db.donors.find({ organizationName: { $exists: true } }).pretty()
```

**Expected output**:
```json
{
  _id: ObjectId("..."),
  name: "Ramesh Kumar",
  bloodGroup: "O+",
  organizationName: "Govt School #1",
  createdBy: ObjectId("...user id..."),
  isAvailable: true,
  ...
}
```

### Check Individual Donor (No Org)

```bash
db.donors.find({ organizationName: { $exists: false } }).pretty()
```

**Expected output**:
```json
{
  _id: ObjectId("..."),
  name: "John Doe",
  bloodGroup: "O+",
  organizationName: undefined,  // or field doesn't exist
  createdBy: ObjectId("...user id..."),
  ...
}
```

---

## Feature Summary

| Feature | Individual | Organization |
|---------|-----------|--------------|
| Account Creation | ✅ Yes | ✅ Yes |
| Donate Registrations | 1 only | Unlimited |
| Show Name | Personal name | Organization name |
| Availability Toggle | ✅ Yes | ✅ Yes |
| Search Visibility | If available | If available |
| Display in Donor Cards | Personal name | Org name + badge |

---

## Common Issues & Solutions

### Issue: "Individual users can only register one donor record"

**Cause**: Trying to create second donor as an individual user

**Solution**: 
- This is expected behavior ✅
- Create a new organization account to test multiple donors
- Or delete the first donor record from database if testing

### Issue: "Authentication required to register a donor"

**Cause**: POST request to `/api/donors` without Authorization header

**Solution**:
- Make sure you're logged in
- Frontend will automatically add token (we added request interceptor)
- If still fails, check localStorage has token: `localStorage.getItem('token')`

### Issue: Organization name not showing in Home page

**Cause**: User object not updated in localStorage

**Solution**:
- Logout and login again
- localStorage is updated during signup/signin
- Check DevTools → Application → Local Storage → key "user"

### Issue: Organization name not showing in Donor Card

**Cause**: Donor record doesn't have organizationName field

**Solution**:
- Delete old donor records from before this feature was added
- Re-register donors using the new organization account
- New donors will have `organizationName` saved

---

## Files Modified

### Backend
- `backend/src/models/user.model.ts` - Added accountType, orgName, orgType fields
- `backend/src/models/donor.model.ts` - Added createdBy, organizationName fields
- `backend/src/controllers/auth.controller.ts` - Updated signup/signin response
- `backend/src/controllers/donor.controller.ts` - Added auth check, one-donor rule, org name
- `backend/src/Routes/donor.routes.ts` - Added authMiddleware to routes

### Frontend
- `src/lib/api.ts` - Added Authorization header request interceptor
- `src/context/AuthContext.tsx` - Updated signup signature, User interface
- `src/components/Auth/SignUp.tsx` - Added account type selection, org fields
- `src/components/Home.tsx` - Show org name instead of personal name
- `src/components/DonorCard.tsx` - Show org name with 🏢 prefix if org donor

---

## Next Steps (Optional Enhancements)

1. **Profile Editing**: Allow users to update organization details
2. **Admin Dashboard**: Show stats per organization
3. **Bulk Donor Upload**: Organizations can upload CSV of donors
4. **Request System**: Allow blood seekers to request blood from organizations
5. **History Tracking**: Show donation history per donor
6. **Email Notifications**: Notify organizations when donor availability changes

