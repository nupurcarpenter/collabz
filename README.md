# Collabzy - Brand and Creator Collaboration Platform

A modern, full-stack web application connecting brands with content creators for seamless collaboration opportunities.

## Overview

Collabzy is a comprehensive platform that bridges the gap between brands and content creators. It provides a professional space for brands to discover creators, initiate collaborations, and manage campaigns while offering creators a centralized hub to showcase their work and connect with brands.

## Features

### For Brands
- Create and manage brand profiles with company information
- Search and discover creators based on category, platform, and engagement
- Launch and manage collaboration campaigns
- Direct messaging with creators
- Instagram-style profile management

### For Creators
- Build professional creator profiles
- Showcase portfolio and social media statistics
- Browse and apply to brand campaigns
- Communicate directly with brands
- Track collaboration opportunities

### Platform Features
- Secure JWT-based authentication
- Real-time messaging system
- Responsive, modern UI with glassmorphism design
- Role-based access control (Brand/Creator)
- Profile customization with image uploads
- MongoDB database for scalable data storage

## Technology Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Modern glassmorphism UI design
- Responsive grid layouts
- Local storage for session management
- Fetch API for backend communication

### Backend
- Node.js & Express.js
- MongoDB with Mongoose ODM
- JWT authentication
- RESTful API architecture
- bcrypt for password encryption
- Middleware for validation and security

### Design
- Navy blue, black, and yellow color scheme
- Inter font family
- Smooth animations and transitions
- Mobile-first responsive design

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- npm or yarn package manager

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Configure environment variables in `.env`:
```env
MONGODB_URI=your_mongodb_connection_string
PORT=3001
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:8080
```

5. Start the backend server:
```bash
npm run dev
```

The API will run on `http://localhost:3001`

### Frontend Setup

1. Return to project root directory

2. Start a local server (using Python):
```bash
python3 -m http.server 8080
```

Or use the provided startup script:
```bash
./start-app.sh
```

3. Access the application at `http://localhost:8080`

## Project Structure

```
PBL/
├── Frontend Files
│   ├── index.html              - Landing page
│   ├── signup.html             - User registration
│   ├── brandlogin.html         - Brand authentication
│   ├── creatorlogin.html       - Creator authentication
│   ├── brand-dashboard.html    - Brand user dashboard
│   ├── creator-dashboard.html  - Creator user dashboard
│   ├── messages.html           - Messaging interface
│   ├── index.css               - Landing page styles
│   ├── signup.css              - Registration page styles
│   ├── stylelogin.css          - Login pages styles
│   ├── dashboard.css           - Dashboard styles
│   └── messages.css            - Messaging styles
│
├── Assets
│   ├── logos/                  - User profile images
│   └── images/                 - Application images
│
└── Backend
    ├── server.js               - Application entry point
    ├── config/                 - Configuration files
    ├── controllers/            - Business logic handlers
    ├── models/                 - Database schemas
    ├── routes/                 - API endpoints
    ├── middleware/             - Authentication & validation
    └── utils/                  - Utility functions
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user profile

### Creators
- `GET /api/creators` - Get all creators
- `GET /api/creators/:id` - Get creator by ID
- `PUT /api/creators/:id` - Update creator profile

### Brands
- `GET /api/brands` - Get all brands
- `GET /api/brands/:id` - Get brand by ID
- `PUT /api/brands/:id` - Update brand profile

### Messages
- `GET /api/messages/conversations` - Get user conversations
- `POST /api/messages/send` - Send message
- `GET /api/messages/search-users` - Search for users

For complete API documentation, see `backend/README.md`

## Usage Guide

### Getting Started

1. **Sign Up**: Create an account as either a Brand or Creator
2. **Complete Profile**: Add your information and upload a profile image
3. **Explore**: Browse creators (as a brand) or brands (as a creator)
4. **Connect**: Use the messaging system to initiate conversations
5. **Collaborate**: Work together on campaigns and projects

### User Roles

**Brand Account**
- Manages company profile
- Searches for creators
- Initiates collaboration requests
- Tracks ongoing campaigns

**Creator Account**
- Showcases portfolio
- Displays social media statistics
- Responds to collaboration opportunities
- Manages partnerships

## Design Philosophy

The application features a premium, modern design with:
- Dark theme with navy blue and black backgrounds
- Gold/yellow accent colors for highlights and CTAs
- Glassmorphism effects for depth
- Smooth animations and micro-interactions
- Professional typography using Inter font
- Instagram-inspired profile sections

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Protected API routes with middleware
- CORS configuration for frontend-backend communication
- Input validation on all forms
- Secure HTTP headers with Helmet

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Future Enhancements

- Real-time notifications
- Advanced analytics dashboard
- Payment integration
- Campaign management tools
- Portfolio showcases
- Review and rating system

## License

This project is created for educational purposes.

## Contact

For inquiries or support, please contact the development team.

---

Built with dedication for seamless brand-creator collaboration.
# collabz
