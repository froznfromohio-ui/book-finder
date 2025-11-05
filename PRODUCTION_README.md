# 🚀 Library Management System - Production Deployment Guide

## Quick Production Setup

### **Prerequisites**
1. **Node.js 18+** installed
2. **MongoDB** - Either local or MongoDB Atlas (cloud)
3. **Google Gemini API Key** (for AI search)

### **Step 1: Install Dependencies**
```bash
npm install
```

### **Step 2: Database Setup**

#### Option A: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create account and cluster
3. Get connection string
4. Add to `.env.production`: `MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/library?retryWrites=true&w=majority`

#### Option B: Local MongoDB
```bash
# Install MongoDB Community Edition
# Windows: Download from https://www.mongodb.com/try/download/community
# macOS: brew install mongodb-community
# Linux: sudo apt install mongodb

# Start MongoDB
mongod --dbpath /path/to/your/data

# Add to .env.production: MONGODB_URI=mongodb://localhost:27017/library
```

### **Step 3: Environment Configuration**
Copy `.env.production` to `.env` and update:
- `JWT_SECRET`: Generate a strong random string
- `EMAIL_USER`: Your Gmail for password recovery
- `EMAIL_PASS`: Gmail app password (not regular password)
- `API_KEY`: Google Gemini API key (get from [Google AI Studio](https://makersuite.google.com/app/apikey))

### **Step 4: Start Production Server**
```bash
# Backend (Production with MongoDB)
npm run production

# Frontend (in another terminal)
npm run dev
```

### **Step 5: Build for Deployment**
```bash
# Build frontend
npm run build

# Preview build
npm run preview
```

## 🌐 Production Deployment Options

### **Option 1: Vercel (Recommended for Frontend)**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### **Option 2: Railway (Full Stack)**
1. Connect GitHub repository
2. Add environment variables
3. Deploy automatically

### **Option 3: DigitalOcean/AWS/Heroku**
- Use `npm run build` for frontend
- Deploy backend with PM2 or Docker
- Configure reverse proxy (nginx)

## 🔐 Security Features in Production

- ✅ JWT Authentication
- ✅ Password hashing with bcrypt
- ✅ Rate limiting (helmet.js)
- ✅ CORS protection
- ✅ Input validation
- ✅ Environment variable protection

## 📊 Features Included

### **For Readers:**
- User registration/login
- Book search with AI recommendations
- Book checkout/return
- Password recovery
- Social login (Google/Apple)

### **For Librarians/Admins:**
- Complete book management
- User management
- Checkout tracking
- Report generation
- Librarian approval system

### **AI Integration:**
- Smart book recommendations using Google Gemini
- Natural language search
- Content-based filtering

## 🚀 Quick Test (After Setup)
1. Open http://localhost:5173
2. Login with:
   - **Reader**: `john@example.com` / `password123`
   - **Admin**: `admin@library.com` / `admin123`
3. Test all features!

## 📋 Environment Variables Required

```env
# Database
MONGODB_URI=mongodb://localhost:27017/library

# Security
JWT_SECRET=your-super-secret-jwt-key

# Email
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# AI
API_KEY=your-google-gemini-api-key

# Server
NODE_ENV=production
PORT=5000
```

## 🐳 Docker Deployment (Optional)

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "run", "production"]
```

## 🆘 Troubleshooting

### MongoDB Connection Issues
```bash
# Test MongoDB connection
mongosh mongodb://localhost:27017/library
```

### Missing Environment Variables
- Ensure all required variables in `.env`
- Check `.env.production` for production defaults

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support
If you encounter issues:
1. Check the terminal for error messages
2. Verify environment variables
3. Ensure MongoDB is running
4. Check network connectivity

---

**🎉 Your production-ready Library Management System is now ready!**

Visit: http://localhost:5173 for the app
API: http://localhost:5000/api