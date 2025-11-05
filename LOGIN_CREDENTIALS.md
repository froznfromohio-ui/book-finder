# 🔐 Login Credentials for Gemini Library System

## 👨‍💼 Librarian Account (Admin Access)
**Username:** `test_librarian`  
**Password:** `admin123`  
**Email:** `librarian@test.com`  
**Role:** Librarian (Full Admin Access)

## 🔧 Super Admin Librarian Account
**Username:** `admin_librarian`  
**Password:** `superadmin123`  
**Email:** `admin@test.com`  
**Role:** Librarian (Super Admin)

## 👤 Reader Account (User Access)
**Username:** `test_reader`  
**Password:** `password123`  
**Email:** `reader@test.com`  
**Role:** Reader

## 🚀 How to Access

1. **Start the application** (if not already running):
   - Backend: `npm run server`
   - Frontend: `npm run dev`

2. **Open your browser** and go to: **http://localhost:5173**

3. **For Librarian Access:**
   - Select "Admin Portal" or "Admin" role
   - Use credentials above
   - This gives you access to book management, user management, and full admin features

4. **For Reader Access:**
   - Select "Reader" role  
   - Use reader credentials above
   - This gives you access to book search, checkout, and return features

## 📋 Available Features

### Librarian Admin Panel:
- ✅ Add/Edit/Delete books
- ✅ Manage users (readers and librarians)
- ✅ View checkout records and statistics
- ✅ Import books
- ✅ Invite other librarians

### Reader Portal:
- ✅ Search books with AI-powered recommendations
- ✅ Checkout/Return books
- ✅ View personal checkout history
- ✅ Filter books by category and availability

## 🎯 Quick Test
1. Log in as `test_librarian` / `admin123`
2. Add a new book using the "Add Book" form
3. Log out and log in as `test_reader` / `password123`
4. Search for and checkout the book you added

The authentication system is fully functional with persistent database storage!