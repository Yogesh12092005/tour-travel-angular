# YSR Tour & Travels - Full Stack Application

A modern tour and travel booking application built with Angular (frontend) and Node.js/Express (backend) with MongoDB database.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.0 or higher)
- MongoDB Compass (for database management)
- Angular CLI (v17 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tour-travel-angular
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   npm run install-server
   ```

4. **Set up MongoDB**
   - Install MongoDB Community Server
   - Start MongoDB service
   - Open MongoDB Compass and connect to `mongodb://localhost:27017/tour_travel`

5. **Configure environment variables**
   - Copy `server/.env` and update with your configuration:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/tour_travel
   JWT_SECRET=your_secure_jwt_secret_key_here
   NODE_ENV=development
   ```

### Running the Application

#### Option 1: Development Mode (Recommended)
Run both frontend and backend concurrently:
```bash
npm run dev
```
This will start:
- Frontend: http://localhost:4200
- Backend: http://localhost:3000

#### Option 2: Separate Terminals
**Backend Server:**
```bash
npm run server
```
**Frontend Server:**
```bash
npm start
```

#### Option 3: Production Build
```bash
# Build frontend
npm run build

# Start backend in production mode
cd server
NODE_ENV=production npm start
```

## 📁 Project Structure

```
tour-travel-angular/
├── server/                      # Backend Node.js application
│   ├── config/                  # Configuration files
│   │   └── db.js               # MongoDB connection
│   ├── controllers/             # Route controllers
│   │   ├── auth.controller.js   # Authentication logic
│   │   ├── package.controller.js # Package management
│   │   └── booking.controller.js # Booking management
│   ├── models/                  # Mongoose models
│   │   ├── User.js             # User schema
│   │   ├── Package.js          # Package schema
│   │   └── Booking.js          # Booking schema
│   ├── routes/                  # API routes
│   │   ├── auth.routes.js      # Authentication routes
│   │   ├── package.routes.js   # Package routes
│   │   └── booking.routes.js   # Booking routes
│   ├── middleware/             # Custom middleware
│   │   └── auth.js             # JWT authentication
│   ├── .env                    # Environment variables
│   ├── package.json             # Backend dependencies
│   └── server.js               # Main server file
├── src/                         # Frontend Angular application
│   ├── app/
│   │   ├── components/           # Reusable components
│   │   │   ├── header/          # Navigation header
│   │   │   └── footer/          # Footer component
│   │   ├── pages/               # Page components
│   │   │   ├── home/            # Homepage
│   │   │   ├── about/           # About page
│   │   │   ├── gallery/         # Photo gallery
│   │   │   ├── packages/        # Tour packages
│   │   │   ├── contact/         # Contact page
│   │   │   └── login/           # Login/Register
│   │   ├── services/            # Angular services
│   │   │   └── api.ts           # API service
│   │   ├── models/              # TypeScript interfaces
│   │   │   ├── package.ts       # Package interface
│   │   │   ├── user.ts          # User interface
│   │   │   └── booking.ts       # Booking interface
│   │   └── environments/         # Environment configs
│   │       ├── environment.ts    # Development config
│   │       └── environment.prod.ts # Production config
│   └── ... (other Angular files)
├── angular.json                 # Angular configuration
├── package.json                 # Frontend dependencies
└── README.md                   # This file
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### Packages
- `GET /api/packages` - Get all packages (with filtering)
- `GET /api/packages/:id` - Get single package
- `GET /api/packages/search/:query` - Search packages
- `POST /api/packages` - Create package (admin only)
- `PUT /api/packages/:id` - Update package (admin only)
- `DELETE /api/packages/:id` - Delete package (admin only)

### Bookings
- `GET /api/bookings` - Get user bookings (protected)
- `GET /api/bookings/:id` - Get single booking (protected)
- `POST /api/bookings` - Create booking (protected)
- `PUT /api/bookings/:id/status` - Update booking status (protected)
- `DELETE /api/bookings/:id` - Cancel booking (protected)

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String (required),
  role: String (enum: ['user', 'admin']),
  createdAt: Date
}
```

### Package Model
```javascript
{
  title: String (required),
  description: String (required),
  price: Number (required),
  duration: String (required),
  category: String (enum: ['domestic', 'international', 'adventure', 'cultural', 'religious', 'honeymoon']),
  image: String (required),
  images: [String],
  highlights: [String],
  includes: [String],
  excludes: [String],
  itinerary: [{
    day: Number,
    title: String,
    description: String,
    activities: [String]
  }],
  rating: Number (0-5),
  reviews: [{
    user: ObjectId,
    rating: Number (1-5),
    comment: String,
    createdAt: Date
  }],
  available: Boolean (default: true),
  maxTravelers: Number (required)
}
```

### Booking Model
```javascript
{
  user: ObjectId (required),
  package: ObjectId (required),
  travelers: Number (required),
  travelDate: Date (required),
  specialRequests: String,
  status: String (enum: ['pending', 'confirmed', 'cancelled', 'completed']),
  totalPrice: Number (required),
  contactInfo: {
    name: String (required),
    email: String (required),
    phone: String (required)
  },
  paymentStatus: String (enum: ['pending', 'paid', 'refunded'])
}
```

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication:

1. **Registration**: User provides name, email, password, and phone
2. **Login**: User provides email and password
3. **Token Generation**: Server generates JWT token upon successful authentication
4. **Token Storage**: Client stores token in localStorage
5. **Protected Routes**: Token sent in `x-auth-token` header for authenticated requests

## 🛠️ Development Features

### Frontend (Angular)
- ✅ Standalone components with Angular Material UI
- ✅ Reactive Forms with validation
- ✅ HTTP interceptors for authentication
- ✅ Responsive design with SCSS
- ✅ Environment-based configuration
- ✅ Type safety with TypeScript

### Backend (Node.js/Express)
- ✅ RESTful API design
- ✅ JWT authentication middleware
- ✅ Request validation with express-validator
- ✅ Error handling and logging
- ✅ CORS configuration
- ✅ MongoDB with Mongoose ODM
- ✅ Environment variable configuration

## 📱 Features

- **User Authentication**: Register, login, profile management
- **Package Management**: Browse, search, filter tour packages
- **Booking System**: Create, view, manage bookings
- **Contact Form**: Send inquiries with package selection
- **Responsive Design**: Mobile-friendly interface
- **Admin Panel**: Package and booking management (admin users)

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use (EADDRINUSE)**
   ```bash
   # Find process using port 3000
   netstat -ano | findstr :3000
   
   # Kill the process
   taskkill /PID <PID> /F
   ```

2. **MongoDB Connection Failed**
   - Ensure MongoDB service is running
   - Check MongoDB URI in `.env` file
   - Verify MongoDB is accessible via Compass

3. **CORS Errors**
   - Verify CORS configuration in `server.js`
   - Check that frontend URL is in allowed origins

4. **Build Errors**
   - Run `npm install` to ensure all dependencies
   - Check TypeScript version compatibility
   - Clear Angular cache: `ng cache-clean`

## 🚀 Deployment

### Production Deployment

1. **Build Frontend**
   ```bash
   npm run build
   ```

2. **Set Environment Variables**
   ```bash
   export NODE_ENV=production
   export JWT_SECRET=your_production_secret
   export MONGODB_URI=mongodb://your-production-db
   ```

3. **Start Production Server**
   ```bash
   cd server
   npm start
   ```

## 📞 Support

For any issues or questions:
- Check the console logs for detailed error messages
- Verify all environment variables are set correctly
- Ensure MongoDB is running and accessible
- Check network connectivity between frontend and backend

---

**YSR Tour & Travels** - Your Gateway to Amazing Travel Experiences! 🌍✈️
- **Packages** - Dynamic tour packages with booking functionality
- **Contact** - Contact form with validation and FAQ section
- **Login** - User authentication with login and registration forms

### Key Functionality
- ✅ Dynamic tour package display with filtering
- ✅ Interactive booking modal with form validation
- ✅ Responsive design for all devices
- ✅ Modern UI with gradient backgrounds and animations
- ✅ Search functionality in navigation
- ✅ Contact form with validation
- ✅ Login/Registration system
- ✅ Image gallery with category filtering
- ✅ Advanced UI with Angular Material components
- ✅ Tailwind CSS for modern styling

## 🛠️ Technologies Used

- **Angular 18** - Frontend framework
- **Angular Material** - UI component library
- **Tailwind CSS** - Utility-first CSS framework
- **TypeScript** - Type-safe JavaScript
- **SCSS** - Enhanced CSS with variables and mixins
- **Node.js/Express** - Backend API (existing)

## 📦 Project Structure

```
tour-travel-angular/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/           # Navigation header
│   │   │   └── footer/           # Footer component
│   │   ├── pages/
│   │   │   ├── home/             # Homepage
│   │   │   ├── about/            # About page
│   │   │   ├── gallery/          # Photo gallery
│   │   │   ├── packages/         # Tour packages
│   │   │   ├── contact/          # Contact page
│   │   │   └── login/            # Login/Register page
│   │   ├── services/
│   │   │   └── api.ts            # API service
│   │   ├── models/
│   │   │   ├── package.ts        # Package interface
│   │   │   ├── user.ts           # User interface
│   │   │   └── booking.ts        # Booking interface
│   │   ├── app.ts                # Main app component
│   │   ├── app.html              # App template
│   │   ├── app.scss              # Global styles
│   │   └── app.routes.ts         # Routing configuration
│   ├── assets/                   # Static assets
│   ├── styles.scss              # Global styles
│   └── main.ts                  # Application entry point
├── angular.json                 # Angular configuration
├── package.json                 # Dependencies
├── tailwind.config.js          # Tailwind configuration
└── tsconfig.json               # TypeScript configuration
```

## 🎨 Design Features

- **Modern UI/UX** - Clean, professional design with gradient backgrounds
- **Responsive Layout** - Works perfectly on desktop, tablet, and mobile
- **Interactive Elements** - Hover effects, animations, and transitions
- **Color Scheme** - Blue and purple gradients with white accents
- **Typography** - Montserrat font for modern look
- **Material Design** - Angular Material components for consistency
- **Tailwind Utilities** - Rapid styling with utility classes

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- Angular CLI (`npm install -g @angular/cli`)

### 1. **Navigate to project directory**
```bash
cd c:\Users\Rohit\OneDrive\Desktop\tour-travel-angular
```

### 2. **Install dependencies**
```bash
npm install
```

### 3. **Start development server**
```bash
ng serve
```
The application will be available at `http://localhost:4200`

### 4. **Build for production**
```bash
ng build
```

### 5. **Run tests**
```bash
ng test
```

## 🌐 Backend Integration

The Angular app is configured to work with the existing Node.js backend:

1. **Start the backend server:**
```bash
cd ../tour_travel/server
npm start
```
The backend runs on `http://localhost:3000`

2. **API Configuration:**
- Base URL: `http://localhost:3000`
- Authentication: JWT tokens
- Endpoints: `/api/packages`, `/api/auth`, `/api/bookings`, etc.

## 📱 Responsive Design

The website is fully responsive with breakpoints:
- **Desktop** - Full grid layouts and hover effects
- **Tablet** - Adjusted grid columns and spacing
- **Mobile** - Stacked layouts and mobile menu

## 🎯 Key Components

### Header Component
- Navigation menu with active states
- Search functionality
- User authentication UI
- Mobile responsive menu

### Home Component
- Hero section with call-to-action buttons
- Featured packages grid
- Company features section
- Customer testimonials
- Call-to-action section

### API Service
- HTTP client for backend communication
- Authentication token management
- Error handling
- Observable-based data flow

### Footer Component
- Company information
- Quick links navigation
- Contact details
- Social media links

## 🔍 Advanced Features

### Angular Material Integration
- MatToolbar for navigation
- MatCard for content cards
- MatButtonModule for actions
- MatIconModule for icons
- MatFormField for forms
- MatProgressSpinner for loading states

### Tailwind CSS Customization
- Custom color palette
- Responsive utilities
- Animation classes
- Component-specific styles

### TypeScript Interfaces
- Strong typing for all data models
- Type-safe API responses
- Interface-based component communication

## 🚀 Deployment

### Build for Production
```bash
ng build --configuration production
```

### Deploy to Static Hosting
The `dist/tour-travel-angular` folder can be deployed to:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend allows requests from `http://localhost:4200`
   - Check server CORS configuration

2. **Module Not Found**
   - Run `npm install` to install dependencies
   - Check Angular CLI version compatibility

3. **Build Errors**
   - Check TypeScript configuration
   - Verify all imports are correct

4. **Styling Issues**
   - Ensure Tailwind CSS is properly configured
   - Check Angular Material theme imports

## 📄 License

This project is created for educational purposes. Feel free to use and modify as needed.

## 👨‍💻 Developer Notes

- Built with Angular 18 standalone components
- Uses Angular Material for UI consistency
- Tailwind CSS for rapid styling
- TypeScript for type safety
- Observables for reactive programming
- Responsive-first design approach

---

**Note**: This Angular version maintains feature parity with the original React version while adding modern Angular capabilities and improved type safety.
