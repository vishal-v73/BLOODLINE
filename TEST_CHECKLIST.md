# Quick Start Testing Checklist

## Pre-Test Setup

- [ ] Start backend: `cd backend && npm run dev`
- [ ] Start frontend: `npm run dev` (from project root)
- [ ] Open http://localhost:5173
- [ ] Open browser DevTools (F12)

---

## ✅ Test Individual Account Flow

### Registration
- [ ] Click signup link
- [ ] Choose "👤 Individual" option
- [ ] Fill form: name, email, password, blood type, phone
- [ ] Note: Org fields NOT visible (conditional)
- [ ] Click "Create Account"
- [ ] Verify: Redirected to home page
- [ ] Verify: "Welcome, {name}!" shows (not org name)
- [ ] Verify: NO 🏢 badge shown

### Donor Registration
- [ ] Click "Register as Donor" button
- [ ] Fill: name, age, gender, blood type, phone, email, address
- [ ] Click "Register as Donor"
- [ ] Verify: Success message appears
- [ ] Verify: Toggle switch visible in Home page profile

### One-Donor Rule Enforcement
- [ ] Click "Register as Donor" again
- [ ] Try to fill and submit
- [ ] Verify: Error message: "Individual users can only register one donor record"

### Availability Toggle
- [ ] On Home page, click availability toggle
- [ ] Verify: Toggle animates (slides from ON → OFF or vice versa)
- [ ] Verify: "Saving..." text appears briefly
- [ ] Go to /search
- [ ] Search for your blood type
- [ ] Verify: Your donor disappears from results (if toggled OFF)
- [ ] Toggle back ON
- [ ] Verify: Your donor reappears in search results

---

## ✅ Test Organization Account Flow

### Registration
- [ ] Go to /signup
- [ ] Choose "🏢 Organization" option
- [ ] Verify: NEW fields appear:
  - [ ] Organization Name input field
  - [ ] Organization Type input field
- [ ] Fill:
  - Name: School Admin
  - Email: admin@school.com
  - Password: password123
  - Blood Type: AB+
  - Phone: +91 9876543210
  - **Organization Name**: Central School
  - **Organization Type**: School
- [ ] Click "Create Account"
- [ ] Verify: Redirected to home

### Home Page - Show Org Name
- [ ] On Home page, verify heading says: "Welcome, Central School!" (NOT "School Admin")
- [ ] Verify: 🏢 School badge is visible
- [ ] Verify: Toggle still works for org accounts

### Multiple Donor Registration
- [ ] Go to /register
- [ ] Register Donor #1:
  - Name: Donor One
  - Age: 25
  - Blood Type: O+
  - Phone: 9999999991
  - Email: donor1@test.com
- [ ] Click "Register as Donor"
- [ ] Verify: Success message
- [ ] Go back to /register
- [ ] Register Donor #2:
  - Name: Donor Two
  - Age: 30
  - Blood Type: A+
  - Phone: 9999999992
  - Email: donor2@test.com
- [ ] Click "Register as Donor"
- [ ] Verify: SUCCESS (no error) - org can create multiple donors ✅

### Donor Search - Show Org Name
- [ ] Go to /search
- [ ] Search for "O+" blood type
- [ ] Verify: Donor One card shows:
  - [ ] "🏢 Central School" as title (NOT "Donor One")
  - [ ] "Registered by: Donor One" as subtitle
  - [ ] All contact details
  - [ ] Availability toggle
- [ ] Search for "A+" blood type
- [ ] Verify: Donor Two card also shows org name
- [ ] If Individual donor visible, verify it shows personal name (NOT org)

---

## ✅ Test Authentication on Protected Routes

### Verify Authorization Header Sent
- [ ] Open DevTools → Network tab
- [ ] Go to /register (as logged-in user)
- [ ] Fill and submit donor form
- [ ] In Network tab, find POST `/donors` request
- [ ] Click request → Headers tab
- [ ] Verify: `Authorization: Bearer {long-token-string}` present
- [ ] Copy the token and verify it matches localStorage token

### Test Protected Routes with No Auth
- [ ] Logout and clear localStorage
- [ ] Open DevTools Console
- [ ] Clear all data: `localStorage.clear()`
- [ ] Try to access `/register`
- [ ] Verify: Redirected to /signin (route is protected) ✅

### Test Unauthenticated Donor Creation (curl test)
- [ ] Open terminal/PowerShell
- [ ] Run:
```powershell
curl -X POST http://localhost:5000/api/donors `
  -H "Content-Type: application/json" `
  -d '{"name":"Test","bloodGroup":"O+","phoneNumber":"1234567890","email":"test@test.com","address":"Test","age":25,"gender":"male"}'
```
- [ ] Verify: Error response: `401 "Authentication required to register a donor"`

---

## ✅ Test Database State

### Check MongoDB
- [ ] Open new terminal
- [ ] Connect to MongoDB: `mongosh`
- [ ] Select DB: `use bloodline`
- [ ] Check individual user:
```
db.users.findOne({email: "admin@school.com"})
```
- [ ] Verify fields exist: `accountType: "organization"`, `orgName: "Central School"`, `orgType: "School"`
- [ ] Check org donor:
```
db.donors.findOne({name: "Donor One"})
```
- [ ] Verify: `organizationName: "Central School"`, `createdBy: ObjectId(...)` present
- [ ] Check individual donor:
```
db.donors.findOne({name: "Individual Donor Name"})
```
- [ ] Verify: `organizationName: undefined` or field missing, `createdBy: ObjectId(...)` present

---

## ✅ Summary Test Matrix

| Feature | Individual | Organization | Status |
|---------|-----------|--------------|--------|
| Create Account | ✅ | ✅ | Test |
| Register 1st Donor | ✅ | ✅ | Test |
| Register 2nd Donor | ❌ Error | ✅ | Test |
| Show Personal Name | ✅ | ❌ | Test |
| Show Org Name | ❌ | ✅ | Test |
| Org Badge in Home | ❌ | ✅ | Test |
| Toggle Availability | ✅ | ✅ | Test |
| Search by Blood Type | ✅ | ✅ | Test |
| Auth Header Sent | ✅ | ✅ | Test |
| Protected Routes | ✅ | ✅ | Test |

---

## Notes

- All tests assume backend and frontend are running
- MongoDB must be running locally on port 27017
- Use unique emails for each test account
- Use unique phone numbers for each donor registration
- Refresh page if localStorage seems stale
- Check browser Console for JS errors
- Check backend Console for API errors

