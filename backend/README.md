# Collabzy Backend API

A comprehensive REST API for connecting brands with influencers/creators for collaborations. Built with Node.js, Express, and MongoDB.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control (Brand/Creator)
- **User Management**: Separate profiles for Brands and Creators with detailed information
- **Campaign Management**: Brands can create, update, and manage campaigns
- **Collaboration System**: Creators can apply to campaigns, negotiate, and track progress
- **Review & Rating System**: Both brands and creators can review each other after collaboration
- **Analytics Dashboard**: Real-time analytics for both brands and creators
- **Search & Filter**: Advanced search functionality for finding the perfect match
- **Messaging System**: Built-in messaging between brands and creators
- **File Uploads**: Support for avatars, portfolios, and deliverables
- **Email Notifications**: Password reset and notifications via email
- **Security**: Helmet, rate limiting, CORS, and input validation

## Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cp env.example .env
```

Update the `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/collabzy?retryWrites=true&w=majority

# JWT Secret Keys
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@collabzy.com

# Cloudinary Configuration (optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 4. MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string and update `MONGODB_URI` in `.env`

### 5. Run the application

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## Project Structure

```
backend/
├── config/
│   ├── db.js              # MongoDB connection
│   ├── cloudinary.js      # Cloudinary configuration
│   └── multer.js          # File upload configuration
├── controllers/
│   ├── authController.js
│   ├── brandController.js
│   ├── campaignController.js
│   ├── collaborationController.js
│   ├── creatorController.js
│   ├── reviewController.js
│   └── analyticsController.js
├── middleware/
│   ├── auth.js            # Authentication middleware
│   ├── errorHandler.js    # Global error handler
│   └── validation.js      # Input validation
├── models/
│   ├── User.js
│   ├── Brand.js
│   ├── Creator.js
│   ├── Campaign.js
│   ├── Collaboration.js
│   ├── Review.js
│   ├── Message.js
│   └── Conversation.js
├── routes/
│   ├── auth.js
│   ├── brands.js
│   ├── campaigns.js
│   ├── collaborations.js
│   ├── creators.js
│   ├── reviews.js
│   └── analytics.js
├── utils/
│   ├── sendEmail.js       # Email utility
│   └── sendToken.js       # JWT token utility
├── .env.example
├── .gitignore
├── package.json
└── server.js              # Entry point
```

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

All authenticated requests require the JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Routes

### Register User
```http
POST /api/auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "creator",
  "displayName": "John's Channel",
  "category": ["tech", "gaming"]
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "creator"
  }
}
```

### Login
```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123",
  "role": "creator"
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Update User Details
```http
PUT /api/auth/updatedetails
Authorization: Bearer <token>
```

**Body:**
```json
{
  "name": "Updated Name",
  "email": "newemail@example.com"
}
```

### Update Password
```http
PUT /api/auth/updatepassword
Authorization: Bearer <token>
```

**Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

### Forgot Password
```http
POST /api/auth/forgotpassword
```

**Body:**
```json
{
  "email": "john@example.com"
}
```

### Reset Password
```http
PUT /api/auth/resetpassword/:resettoken
```

**Body:**
```json
{
  "password": "newpassword123"
}
```

### Logout
```http
GET /api/auth/logout
Authorization: Bearer <token>
```

---

## Creator Routes

### Get All Creators
```http
GET /api/creators?page=1&limit=20&category=tech&sort=-rating
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 20)
- `category`: Filter by category
- `sort`: Sort by field (prefix with - for descending)

### Search Creators
```http
GET /api/creators/search?query=fashion&platform=instagram&minFollowers=10000
```

**Query Parameters:**
- `query`: Text search
- `category`: Category filter (comma-separated)
- `platform`: Platform filter (comma-separated)
- `minFollowers`: Minimum followers
- `maxFollowers`: Maximum followers
- `minEngagement`: Minimum engagement rate
- `location`: Location filter

### Get Single Creator
```http
GET /api/creators/:id
```

### Get My Profile (Creator Only)
```http
GET /api/creators/me
Authorization: Bearer <token>
```

### Update Creator Profile
```http
PUT /api/creators/:id
Authorization: Bearer <token>
```

**Body:**
```json
{
  "displayName": "Updated Name",
  "bio": "Updated bio",
  "category": ["fashion", "beauty"],
  "platforms": [
    {
      "name": "instagram",
      "username": "johndoe",
      "followers": 50000,
      "engagementRate": 4.5,
      "profileUrl": "https://instagram.com/johndoe"
    }
  ],
  "pricing": {
    "instagramPost": 500,
    "instagramStory": 200
  }
}
```

---

## Brand Routes

### Get All Brands
```http
GET /api/brands
```

### Get Single Brand
```http
GET /api/brands/:id
```

### Get My Profile (Brand Only)
```http
GET /api/brands/me
Authorization: Bearer <token>
```

### Update Brand Profile
```http
PUT /api/brands/:id
Authorization: Bearer <token>
```

**Body:**
```json
{
  "brandName": "Tech Corp",
  "description": "Leading tech company",
  "website": "https://techcorp.com",
  "category": ["tech", "innovation"],
  "companySize": "51-200",
  "location": {
    "city": "San Francisco",
    "country": "USA"
  },
  "budget": {
    "min": 1000,
    "max": 10000
  }
}
```

---

## Campaign Routes

### Get All Campaigns
```http
GET /api/campaigns?status=active&category=tech
```

### Get Single Campaign
```http
GET /api/campaigns/:id
```

### Create Campaign (Brand Only)
```http
POST /api/campaigns
Authorization: Bearer <token>
```

**Body:**
```json
{
  "title": "Summer Fashion Campaign",
  "description": "Looking for fashion influencers for our summer collection",
  "category": "fashion",
  "platforms": ["instagram", "tiktok"],
  "contentType": ["post", "reel", "story"],
  "budget": {
    "min": 500,
    "max": 2000
  },
  "timeline": {
    "startDate": "2024-06-01",
    "endDate": "2024-08-31",
    "applicationDeadline": "2024-05-15"
  },
  "requirements": {
    "minFollowers": 10000,
    "minEngagementRate": 3,
    "locations": ["USA", "Canada"]
  },
  "targetCreators": 5,
  "visibility": "public"
}
```

### Update Campaign
```http
PUT /api/campaigns/:id
Authorization: Bearer <token>
```

### Delete Campaign
```http
DELETE /api/campaigns/:id
Authorization: Bearer <token>
```

### Get My Campaigns (Brand Only)
```http
GET /api/campaigns/my
Authorization: Bearer <token>
```

---

## Collaboration Routes

### Apply to Campaign (Creator Only)
```http
POST /api/collaborations/apply/:campaignId
Authorization: Bearer <token>
```

**Body:**
```json
{
  "proposedBudget": {
    "amount": 1500,
    "currency": "USD"
  },
  "proposal": {
    "message": "I'd love to work with you on this campaign",
    "expectedDeliverables": ["3 Instagram posts", "5 stories"],
    "timeline": "2 weeks"
  }
}
```

### Get My Collaborations (Creator)
```http
GET /api/collaborations/my
Authorization: Bearer <token>
```

### Get My Brand Collaborations (Brand)
```http
GET /api/collaborations/brand/my
Authorization: Bearer <token>
```

### Get Campaign Collaborations (Brand)
```http
GET /api/collaborations/campaign/:campaignId
Authorization: Bearer <token>
```

### Update Collaboration Status (Brand)
```http
PUT /api/collaborations/:id/status
Authorization: Bearer <token>
```

**Body:**
```json
{
  "status": "accepted",
  "finalBudget": {
    "amount": 1500
  }
}
```

### Add Message to Collaboration
```http
POST /api/collaborations/:id/messages
Authorization: Bearer <token>
```

**Body:**
```json
{
  "message": "Looking forward to working with you!",
  "attachments": ["url1", "url2"]
}
```

### Submit Deliverable (Creator)
```http
POST /api/collaborations/:id/deliverables
Authorization: Bearer <token>
```

**Body:**
```json
{
  "title": "Instagram Post 1",
  "description": "First post for the campaign",
  "contentUrl": "https://instagram.com/p/...",
  "metrics": {
    "views": 50000,
    "likes": 5000,
    "comments": 200,
    "shares": 100
  }
}
```

---

## Review Routes

### Create Review
```http
POST /api/reviews/:collaborationId
Authorization: Bearer <token>
```

**Body:**
```json
{
  "rating": 5,
  "categories": {
    "communication": 5,
    "professionalism": 5,
    "quality": 4,
    "timeliness": 5
  },
  "review": "Excellent collaboration! Highly recommended.",
  "pros": ["Professional", "On time", "Great quality"],
  "cons": [],
  "wouldWorkAgain": true
}
```

### Get Creator Reviews
```http
GET /api/reviews/creator/:creatorId
```

### Get Brand Reviews
```http
GET /api/reviews/brand/:brandId
```

### Mark Review as Helpful
```http
PUT /api/reviews/:id/helpful
Authorization: Bearer <token>
```

---

## Analytics Routes

### Get Brand Dashboard
```http
GET /api/analytics/brand/dashboard
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalCampaigns": 10,
      "activeCampaigns": 3,
      "completedCampaigns": 5,
      "totalCollaborations": 25,
      "totalSpent": 50000,
      "averageRating": 4.5
    },
    "recentCollaborations": [...]
  }
}
```

### Get Creator Dashboard
```http
GET /api/analytics/creator/dashboard
Authorization: Bearer <token>
```

### Get Campaign Analytics (Brand)
```http
GET /api/analytics/campaign/:campaignId
Authorization: Bearer <token>
```

### Get Platform Statistics
```http
GET /api/analytics/platform
```

---

## Security Features

- **Helmet**: Sets various HTTP headers for security
- **Rate Limiting**: Prevents brute force attacks
- **CORS**: Configured for cross-origin requests
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password encryption
- **Input Validation**: express-validator for request validation
- **MongoDB Injection Prevention**: mongoose sanitization

## 🛠️ Error Handling

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message here",
  "error": {} // Only in development mode
}
```

Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## Testing

You can test the API using:
- **Postman**: Import the endpoints and test
- **Thunder Client**: VS Code extension
- **cURL**: Command line testing

Example cURL request:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"creator"}'
```

## Additional Features to Implement

- [ ] File upload with Cloudinary integration
- [ ] Real-time messaging with Socket.io
- [ ] Payment processing with Stripe
- [ ] Email templates for notifications
- [ ] Advanced analytics and reporting
- [ ] Admin panel
- [ ] Export data functionality
- [ ] Two-factor authentication

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is licensed under the ISC License.

## Support

For support, email support@collabzy.com or open an issue in the repository.

