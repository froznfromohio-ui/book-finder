# 🗄️ **MongoDB Connection Setup**

## 📋 **Step-by-Step Guide**

### **Step 1: Start MongoDB Server**

**Option A: If MongoDB is installed locally:**
```bash
# Start MongoDB service
net start MongoDB

# Or start MongoDB manually
mongod --dbpath "C:\Program Files\MongoDB\Server\7.0\data"
```

**Option B: Use MongoDB Compass (if you're using it):**
- MongoDB Compass should be running
- It handles the database connection automatically

**Option C: MongoDB Atlas (Cloud - Recommended):**
- Go to https://mongodb.com/atlas
- Create free account and cluster
- Get connection string
- Update .env file with Atlas connection string

---

### **Step 2: Switch to Real Backend API**

**Change App.tsx imports from:**
```typescript
import * as libraryService from './services/mockLibraryService';
import { findBooksWithGemini } from './services/mockGeminiService';
```

**To:**
```typescript
import * as libraryService from './services/libraryServiceClient';
import { findBooksWithGemini } from './services/geminiServiceClient';
```

---

### **Step 3: Start Backend Server**

```bash
# Start the backend API server
npm run server
```

**This starts the backend on:** http://localhost:5000

---

### **Step 4: Test the Connection**

**Frontend:** http://localhost:5173/
**Backend API:** http://localhost:5000/api/initial-data

---

## 🔍 **Verify Your Data**

Once connected, your real account data should be available.

**To check your database:**
- Connect using MongoDB Compass
- Navigate to `library` database
- Check `readers` collection for your user account

---

## 🚨 **Common Issues & Solutions**

**1. MongoDB Not Running:**
- Start MongoDB service or Compass
- Check if port 27017 is available

**2. Backend Not Connecting:**
- Ensure .env has correct MONGODB_URI
- Check server logs for connection errors

**3. Frontend API Errors:**
- Make sure backend is running on port 5000
- Check browser console for API call errors

---

## ✅ **Success Indicators**

When everything is working:
- ✅ Backend server starts without errors
- ✅ Frontend loads your real user data
- ✅ You can log in with your real email
- ✅ Books and checkout records load from database

---

**Ready to start? Which MongoDB option do you prefer?**