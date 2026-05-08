# Quick Testing Guide - All Features

## Pre-Flight Checklist
✅ App starts at HomePage
✅ Image upload endpoint functional
✅ No build errors
✅ Frontend and backend connected

---

## Test Case 1: Add Venue with Image

**Steps:**
1. Open http://localhost:8081
2. Click "Sign up"
3. Fill form:
   - Name: Test User
   - Email: venue@test.com
   - Password: Test123
   - Role: **Venue Owner**
4. Click "Sign Up"
5. Click on user menu → "Venue Dashboard"
6. Click "Add New Venue"
7. Fill form:
   - Name: "Test Venue"
   - Description: "A beautiful venue for events"
   - Location: "Delhi"
   - Capacity: 300
   - Price: 150000
   - Amenities: "WiFi, Parking, AC"
   - Available Dates: Select 2025-12-15
   - **IMAGE: Click upload area and select a JPG/PNG**
8. Click "Add Venue"

**Expected Results:**
- ✅ No 413 error
- ✅ Success toast message
- ✅ Venue appears in dashboard list
- ✅ Image displayed in venue card

---

## Test Case 2: View Venue as Customer

**Steps:**
1. Logout (click user menu → Logout)
2. Click "Sign up" (create new customer account)
   - Role: **Customer**
3. Click "Book Event"
4. Fill event details:
   - Event Name: "My Event"
   - Type: "Wedding"
   - **Date: 2025-12-15** (same as venue)
   - Time: 05:00 PM
   - **Location: Delhi** (same as venue)
   - Guests: 250
5. Click "Continue to Venue Selection"

**Expected Results:**
- ✅ "Test Venue" appears in list
- ✅ Venue card shows:
  - Venue name
  - **Venue image** ← Main test point
  - Location, capacity, amenities
  - Price (₹1,50,000)
- ✅ "Select Venue" button clickable

---

## Test Case 3: Add Service with Image

**Steps:**
1. Logout
2. Sign up as Service Provider (role: service_provider)
3. Click user menu → "Service Dashboard"
4. Click "Add New Service"
5. Fill form:
   - Name: "Professional Photography"
   - Category: "Photography"
   - Description: "High-quality wedding photography"
   - Price: 50000
   - Min Capacity: 50
   - Max Capacity: 500
   - Location: "Delhi"
   - Preferred Locations: "Delhi, Gurgaon"
   - Available Dates: 2025-12-15
   - **IMAGE: Select a photo**
6. Click "Add Service"

**Expected Results:**
- ✅ No errors
- ✅ Service appears in dashboard
- ✅ Image displayed

---

## Test Case 4: View Service as Customer

**Steps:**
1. Logout, login/signup as customer
2. Go to Book Event → create with:
   - Date: 2025-12-15
   - Location: Delhi
3. Select venue (from Test Case 2)
4. Click "Continue to Services"

**Expected Results:**
- ✅ "Professional Photography" appears
- ✅ Service card shows:
  - Service name
  - **Service image** ← Main test point
  - Category, location, price
- ✅ Can select service

---

## Test Case 5: Edit Venue

**Steps:**
1. Login as venue owner
2. Go to Venue Dashboard
3. Find "Test Venue"
4. Click "Edit Details"
5. Change price to 200000
6. Click "Update Venue"

**Expected Results:**
- ✅ Success message
- ✅ Venue list updates with new price
- ✅ Image still displays

---

## Test Case 6: Image Format Support

**Try uploading these image types:**
- ✅ JPG/JPEG
- ✅ PNG
- ✅ GIF
- ❌ PDF (should fail)
- ❌ TXT (should fail)

---

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Image not showing | Image path broken | Check browser console, verify `/api/upload` returns correct path |
| 413 error on submit | Image too large | Select smaller image (< 10MB) |
| Image upload slow | Large file | Compression needed (future enhancement) |
| Placeholder shows instead of image | Image not uploaded | Ensure "Add Venue" clicked, not just form submission |

---

## Browser Console Checks

Open DevTools (F12) and check:

1. **Network Tab:**
   - POST `/api/upload` → 200 response
   - Response body: `{ "imageUrl": "/uploads/filename.jpg" }`

2. **Console Tab:**
   - No "Image upload failed" errors
   - No CORS errors

3. **Image Requests:**
   - GET `/uploads/filename.jpg` → 200 (image loads)

---

## Database Check (MongoDB)

```javascript
// In MongoDB compass, check venue document:
{
  _id: ObjectId(...),
  name: "Test Venue",
  location: "Delhi",
  images: [
    "/uploads/1731434567890-123456.jpg"  // ← Should be here
  ],
  // ... other fields
}
```

---

## File System Check

```bash
# Check uploads directory:
C:\eventify-celebrations-planner-main\public\uploads\

# Should contain:
1731434567890-123456.jpg
1731434568901-234567.png
# etc...
```

---

## Performance Notes

- **Image serving:** Via `express.static()` ✅ Fast
- **Upload size:** 10MB max (configurable)
- **Storage:** Disk-based (can upgrade to S3/CloudStorage)

---

## Rollback Instructions (If needed)

If image feature breaks:
1. Remove multer from server dependencies
2. Revert `server/index.js` to previous version
3. Revert form components to skip images
4. Restart server

All venue/service data remains intact (no images, but data preserved).

---

## Success Criteria ✅

After testing all cases above:
- [ ] Venues can be created with images
- [ ] Services can be created with images
- [ ] Images display in customer booking pages
- [ ] Images persist after page refresh
- [ ] No console errors
- [ ] No 413 errors
- [ ] App starts at HomePage
- [ ] Edit/Delete features work
- [ ] Customer filtering works (by date/location/capacity)

**Mark as complete when all checkboxes verified!**
