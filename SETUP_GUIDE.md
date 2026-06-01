# Setup Guide - Turkish Students Events Platform

## Quick Start Instructions

### 1. Fix MongoDB Connection Issue

**Option A: Use MongoDB Atlas (Recommended)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. Edit your `.env` file and replace the `MONGODB_URI` with your Atlas connection string

**Option B: Install MongoDB Locally**
1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Install it on your Windows machine
3. Start the MongoDB service

### 2. Start the Application

```bash
npm start
```

The application will run on `http://localhost:3000`

## How to Use the Platform

### Registration Process:
1. **Open the website**: Go to `http://localhost:3000`
2. **Click "Kayıt Ol"** (Register) in the navigation bar
3. **Fill out the form**:
   - Name (İsim)
   - Email
   - University (Üniversite)
   - City (Şehir)
   - Password (Şifre)
   - Confirm Password (Şifre Tekrarı)
4. **Click "Hesap Oluştur"** (Create Account)
5. You'll be automatically logged in and redirected to the home page

### Login Process:
1. **Click "Giriş Yap"** (Login) in the navigation bar
2. **Enter your credentials**:
   - Email
   - Password
3. **Click "Giriş Yap"** (Login)
4. You'll be redirected to the home page

### Accessing User Data:

**Option 1: Admin Dashboard**
1. After logging in, click "Admin" in the navigation bar
2. View all registered users and statistics
3. See user details including:
   - Name, Email, University, City
   - Join date
   - Number of events created/joined

**Option 2: Profile Page**
1. Click "Profil" (Profile) in the navigation bar
2. View your own profile information
3. See your created and joined events

**Option 3: Direct API Access**
- Get all users: `GET /api/admin/users`
- Get user stats: `GET /api/admin/stats`
- Get user profile: `GET /api/auth/me`

## Features Available

### For All Users:
- ✅ View upcoming events
- ✅ Search and filter events
- ✅ View event details with map
- ✅ Register and login

### For Authenticated Users:
- ✅ Create new events
- ✅ Join/leave events
- ✅ View profile
- ✅ Access admin dashboard
- ✅ View event participants

### Admin Features:
- ✅ View all registered users
- ✅ View platform statistics
- ✅ Monitor user activity

## Development Features to Add

Based on your requirements, here are the features you can add next:

1. **Messaging System**: Communication between event participants
2. **Notification System**: Email/SMS notifications
3. **Analytics Dashboard**: Event statistics
4. **AI Recommendations**: Event recommendations based on user preferences
5. **Language Support**: Turkish language option

## Troubleshooting

### MongoDB Connection Error:
- Make sure MongoDB is running (if using local installation)
- Check your connection string in `.env` file
- Try using MongoDB Atlas for easier setup

### Port Already in Use:
- Change the PORT in your `.env` file
- Or kill the existing process: `taskkill /F /IM node.exe`

### Module Not Found Errors:
- Run `npm install` to install dependencies
- Make sure you're in the correct directory

## File Structure

```
school preject/
├── backend/
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   └── server.js        # Main server file
├── frontend/
│   ├── pages/           # HTML pages
│   ├── css/             # Stylesheets
│   └── js/              # JavaScript modules
├── package.json         # Dependencies and scripts
├── .env                 # Environment variables
└── README.md            # Project documentation
```

## API Endpoints

### Authentication:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Events:
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get specific event
- `POST /api/events` - Create new event
- `POST /api/events/:id/join` - Join event
- `DELETE /api/events/:id/join` - Leave event

### Admin:
- `GET /api/admin/users` - Get all users
- `GET /api/admin/stats` - Get platform statistics

## Next Steps

1. **Fix MongoDB connection** (see options above)
2. **Start the application** with `npm start`
3. **Register a test account**
4. **Create some test events**
5. **Explore the admin dashboard**
6. **Start adding the additional features** you mentioned

The platform is now ready for your thesis project! 🎉
