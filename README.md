# Tour & Travel Booking System

## Project Overview

A full-stack Tour & Travel Booking System developed using Angular, Node.js, Express.js, and MongoDB. The platform allows users to explore travel packages, view package details, make bookings, complete online payments, and manage their profiles. An integrated Admin Panel enables administrators to manage packages, bookings, users, reviews, gallery content, and payment records efficiently.

---

## Features

### User Features

* User Registration and Login Authentication
* Browse Travel Packages
* Package Details View
* Online Package Booking
* Razorpay Payment Integration
* Booking Confirmation and Status Tracking
* User Profile Management
* Package Review and Rating System
* Gallery and Travel Destinations Showcase
* Contact Form Support

### Admin Features

* Secure Admin Login
* Dashboard with Statistics
* Package Management (Add, Update, Delete)
* Booking Management
* User Management
* Review Moderation
* Gallery Management
* Contact Inquiry Management
* Payment Monitoring and Tracking

---

## Tech Stack

### Frontend

* Angular
* TypeScript
* Angular Material
* HTML5
* SCSS
* Tailwind CSS

### Backend

* Node.js
* Express.js

### Database

* MongoDB
* Mongoose

### Payment Gateway

* Razorpay

### Version Control

* Git
* GitHub

---

## Project Structure

```text
tour-travel-angular/
│
├── src/                    # Main User Website
├── server/                 # Node.js + Express Backend
├── projects/
│   └── admin-panel/        # Admin Panel
│
├── package.json
├── angular.json
└── README.md
```

---

## Installation Steps

### Clone Repository

```bash
git clone https://github.com/Yogesh12092005/tour-travel-angular.git
cd tour-travel-angular
```

### Install Frontend Dependencies

```bash
npm install
```

### Install Backend Dependencies

```bash
cd server
npm install
cd ..
```

### Configure Environment Variables

Create a `.env` file inside the `server` folder:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### Start Frontend

```bash
ng serve
```

Frontend URL:

```text
http://localhost:4200
```

### Start Backend

```bash
cd server
npm start
```

Backend URL:

```text
http://localhost:5000
```

### Start Admin Panel

```bash
cd projects/admin-panel
npx ng serve --port 4201
```

Admin Panel URL:

```text
http://localhost:4201
```

---

## Future Improvements

* Email Notifications
* Booking Invoice Generation
* Travel Package Recommendations
* Multi-language Support
* Advanced Analytics Dashboard
* Hotel and Flight Integration

---

## Author

Yogesh Sali

GitHub:
https://github.com/Yogesh12092005


## Screenshots

### Home Page
![Home Page](screenshots/home.png)

### Packages Page
![Packages](screenshots/packages.png)

### Booking Page
![Booking](screenshots/booking.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)