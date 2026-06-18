# Tour & Travel Angular Project - Complete Setup Guide

## 🚀 Project Overview
This is a complete Tour & Travel booking application with:
- Angular 17 Frontend
- Node.js/Express Backend
- MongoDB Database
- Admin Panel for managing packages, gallery, and users
- User registration and authentication

## 📋 Prerequisites
- Node.js (v16 or higher)
- MongoDB (installed and running)
- Angular CLI

## 🛠️ Setup Instructions

### 1. Install Dependencies

#### Frontend Dependencies
```bash
cd c:\Users\Rohit\OneDrive\Desktop\tour-travel-angular
npm install
```

#### Backend Dependencies
```bash
cd server
npm install
```

### 2. Start MongoDB
Make sure MongoDB is running:
```bash
mongod
```

### 3. Setup Database
Run the database setup script to create sample data:
```bash
cd server
node setup-database.js
```

This will create:
- Admin user: `admin@tourtravel.com` / `admin123`
- Sample travel packages
- Sample gallery images
- Sample users

### 4. Start Backend Server
```bash
cd server
npm start
```
Backend will run on: `http://localhost:3000`

### 5. Start Frontend
```bash
cd c:\Users\Rohit\OneDrive\Desktop\tour-travel-angular
ng serve --port 4201
```
Frontend will run on: `http://localhost:4201`

## 🔐 Login Credentials

### Admin Panel
- URL: `http://localhost:4201/admin`
- Email: `admin@tourtravel.com`
- Password: `admin123`

### Sample Users
- Email: `john@example.com` / Password: `password123`
- Email: `jane@example.com` / Password: `password123`

## 📱 Features

### User Features
- ✅ User Registration
- ✅ User Login
- ✅ Browse Travel Packages
- ✅ View Gallery
- ✅ Make Bookings
- ✅ Contact Form

### Admin Features
- ✅ Dashboard with Statistics
- ✅ Package Management (CRUD)
- ✅ Gallery Management (CRUD)
- ✅ User Management
- ✅ Booking Management

## 🗄️ Database Tables/Collections

### Users Collection
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  phone: String,
  role: String ('user' | 'admin'),
  status: String ('active' | 'inactive'),
  createdAt: Date,
  updatedAt: Date
}
```

### Packages Collection
```javascript
{
  title: String,
  description: String,
  price: Number,
  duration: String,
  category: String,
  location: String,
  image: String,
  highlights: [String],
  inclusions: [String],
  exclusions: [String],
  rating: Number,
  reviews: Number,
  available: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Gallery Collection
```javascript
{
  title: String,
  description: String,
  image: String,
  category: String,
  tags: [String],
  featured: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Bookings Collection
```javascript
{
  user: ObjectId,
  package: ObjectId,
  travelers: Number,
  travelDate: Date,
  totalAmount: Number,
  status: String,
  paymentStatus: String,
  contactInfo: Object,
  specialRequests: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Packages
- `GET /api/packages` - Get all packages
- `GET /api/packages/:id` - Get single package
- `POST /api/packages` - Create package (admin only)
- `PUT /api/packages/:id` - Update package (admin only)
- `DELETE /api/packages/:id` - Delete package (admin only)

### Gallery
- `GET /api/gallery` - Get all gallery images
- `GET /api/gallery/:id` - Get single image
- `POST /api/gallery` - Create image (admin only)
- `PUT /api/gallery/:id` - Update image (admin only)
- `DELETE /api/gallery/:id` - Delete image (admin only)

### Admin
- `GET /api/admin/dashboard` - Get dashboard stats
- `GET /api/admin/users` - Get all users
- `PATCH /api/admin/users/:id/status` - Update user status
- `DELETE /api/admin/users/:id` - Delete user

## 🎯 How to Use

### For Users:
1. Register a new account or login
2. Browse available travel packages
3. View gallery images
4. Make bookings for desired packages
5. Contact for more information

### For Admins:
1. Login with admin credentials
2. Access admin panel at `/admin`
3. View dashboard statistics
4. Manage packages (add/edit/delete)
5. Manage gallery images
6. Manage users and their status
7. View and manage bookings

## 🔧 Troubleshooting

### Common Issues:
1. **Port already in use**: Use `--port 4201` for Angular
2. **MongoDB connection error**: Make sure MongoDB is running
3. **CORS errors**: Backend CORS is configured for localhost:4201
4. **Module not found**: Run `npm install` in both frontend and server folders

### Reset Database:
```bash
cd server
node setup-database.js
```

## 📞 Support
If you encounter any issues:
1. Check MongoDB is running
2. Verify all dependencies are installed
3. Check console for error messages
4. Ensure correct API endpoints are being called

## 🎉 Enjoy Your Tour & Travel Application!
This application provides a complete solution for managing tour packages, bookings, and user management with a modern, responsive interface.
