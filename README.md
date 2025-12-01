# Full-Stack E-commerce Platform (MERN)

A full-stack e-commerce application built with MongoDB, Express, React, and Node.js.

## Features

- User registration and authentication (JWT)
- Product listing and details
- Shopping cart and checkout
- Payment integration with Stripe
- Email notifications using SendGrid

## Technologies Used

- Frontend: React
- Backend: Node.js, Express
- Database: MongoDB
- Authentication: JWT
- Payments: Stripe
- Email Service: SendGrid

## Setup Instructions

1. Clone the repository

   git clone https://github.com/yashrajp911/Full-Stack-E-commerce-Platform-MERN.git
   cd Full-Stack-E-commerce-Platform-MERN

2. Install dependencies

   # Backend
   npm install
   # Frontend
   cd frontend
   npm install

3. Create a `.env` file in `backend/` with your keys

   MONGO_URI=your_mongo_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=4000
   SENDGRID_API_KEY=your_sendgrid_api_key
   SENDER_EMAIL=your_email@example.com
   STRIPE_SECRET_KEY=your_stripe_secret
   FRONTEND_URL=http://localhost:3000

4. Run the application

   # Backend
   cd backend
   npm run dev

   # Frontend
   cd frontend
   npm start

5. Open http://localhost:3000 in your browser.

## Notes

- Keep your `.env` file private. Do not commit it to GitHub.
- All secret keys should be loaded from environment variables.
