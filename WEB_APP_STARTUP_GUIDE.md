# 🚀 Web Application Startup Guide

## Quick Start Instructions

### Step 1: Stop Any Existing Processes
If you see "localhost refused to connect" errors, first stop any existing servers:

```bash
# Kill any running npm processes (Windows)
taskkill /F /IM node.exe

# Or kill any running npm processes (Mac/Linux)
pkill -f npm
```

### Step 2: Start Backend Server (Required First)
```bash
npm run server
```
**Expected Output:** "🚀 Server running on http://localhost:5000"

### Step 3: Start Frontend Server (New Terminal)
```bash
npm run dev
```
**Expected Output:** "Local: http://localhost:5173"

### Step 4: Access Your Application
Open your browser and go to: **http://localhost:5173**

## Troubleshooting "Connection Refused" Issues

### If Port 5000 is Busy:
```bash
# Change PORT in .env file
PORT=5001

# Then restart backend
npm run server
```

### If Port 5173 is Busy:
```bash
# Vite will automatically use next available port (5174, 5175, etc.)
npm run dev
```

### If MongoDB Connection Fails:
```bash
# Check MongoDB is running
mongod --version

# Or use local MongoDB connection string in .env
MONGODB_URI=mongodb://localhost:27017/library
```

## Verification Commands

### Check Backend Health:
```bash
curl http://localhost:5000/api/health
```
**Expected:** `{"status":"OK","timestamp":"...","uptime":...}`

### Check Frontend Status:
```bash
curl http://localhost:5173
```
**Expected:** HTML response (not connection refused)

## Current Status
- ✅ Backend: Express.js on port 5000
- ✅ Frontend: React/Vite on port 5173
- ✅ Database: MongoDB integration
- ✅ Authentication: Full user management

## Need Help?
If still getting connection errors, try:
1. Restart your computer
2. Run `npm install` to ensure dependencies
3. Check firewall settings
4. Try different ports (5001, 5002, etc.)

The application is fully functional - the issue is just getting both servers running correctly!