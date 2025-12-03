# Slowest Fashion - Handmade Clothes Marketplace

A full-featured e-commerce marketplace for handmade sustainable fashion, built with Node.js, Express, Firebase, and vanilla JavaScript.

## Features

### For Customers
- Browse handmade clothing collections
- View detailed product information with image galleries
- Select sizes and colors
- Add items to shopping cart
- Complete checkout with shipping information
- Cash on Delivery payment option
- User authentication (signup/login)

### For Admin/Owner
- Secure admin dashboard
- Upload and manage products
- Add multiple product images
- Set prices, stock, sizes, and colors
- View and manage customer orders
- Update order statuses

## Tech Stack

**Backend:**
- Node.js + Express
- Firebase Admin SDK (Authentication, Firestore, Storage)
- Multer (file uploads)

**Frontend:**
- HTML5, CSS3, JavaScript (ES6+)
- Firebase Client SDK
- Responsive design

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- Firebase account

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** (Email/Password)
4. Enable **Firestore Database**
5. Enable **Storage**
6. Generate a service account key:
   - Go to Project Settings > Service Accounts
   - Click "Generate New Private Key"
   - Save the JSON file as `firebase-service-account.json` in the `backend/` directory

7. Get your Firebase web config:
   - Go to Project Settings > General
   - Scroll to "Your apps" and add a web app
   - Copy the configuration object

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env file with your Firebase credentials
# FIREBASE_PROJECT_ID=your-project-id
# FIREBASE_PRIVATE_KEY=your-private-key
# FIREBASE_CLIENT_EMAIL=your-client-email
```

**Alternative:** Instead of using environment variables, you can place your `firebase-service-account.json` file in the `backend/` directory.

### 3. Frontend Setup

Edit `firebase-config.js` in the root directory and replace the placeholder values with your Firebase web config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Create Admin User

After setting up Firebase, you need to create an admin user:

1. First, create a regular user account through the signup page
2. Get the user's UID from Firebase Console (Authentication section)
3. Use the API to set admin role:

```bash
curl -X POST http://localhost:3000/api/auth/set-admin \
  -H "Content-Type: application/json" \
  -d '{"uid": "USER_UID_HERE"}'
```

### 5. Run the Application

**Start the backend server:**
```bash
cd backend
npm start
# Server runs on http://localhost:3000
```

**Start the frontend:**
```bash
# In the root directory
python3 -m http.server 8000
# Frontend runs on http://localhost:8000
```

## Usage

### Customer Flow
1. Visit `http://localhost:8000`
2. Browse products on the homepage
3. Click on a product to view details
4. Select size/color and add to cart
5. View cart and proceed to checkout
6. Fill in shipping information
7. Place order

### Admin Flow
1. Login with admin credentials at `http://localhost:8000/login.html`
2. You'll be redirected to `http://localhost:8000/admin/dashboard.html`
3. Click "Add New Product" to upload products
4. Fill in product details and upload images
5. View and manage orders in the Orders section

## Project Structure

```
slowest-fashion/
├── backend/
│   ├── config/
│   │   └── firebase.js          # Firebase Admin SDK config
│   ├── middleware/
│   │   └── auth.js               # Authentication middleware
│   ├── routes/
│   │   ├── auth.js               # Auth routes
│   │   ├── products.js           # Product CRUD routes
│   │   └── orders.js             # Order routes
│   ├── server.js                 # Express server
│   └── package.json
├── admin/
│   ├── dashboard.html            # Admin product management
│   ├── add-product.html          # Add new product
│   ├── orders.html               # Order management
│   └── admin.js                  # Admin JavaScript
├── assets/                       # Product images
├── SF_figma/                     # Figma design references
├── index.html                    # Homepage
├── login.html                    # Login page
├── signup.html                   # Signup page
├── product.html                  # Product detail page
├── cart.html                     # Shopping cart
├── checkout.html                 # Checkout page
├── order-confirmation.html       # Order success page
├── styles.css                    # Main styles
├── auth.css                      # Auth & admin styles
├── app.js                        # Main JavaScript
├── cart.js                       # Cart management
├── auth.js                       # Auth logic
└── firebase-config.js            # Firebase client config
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/set-admin` - Set admin role
- `GET /api/auth/profile/:uid` - Get user profile
- `PUT /api/auth/profile/:uid` - Update user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/user/:userId` - Get user's orders
- `GET /api/orders/admin/all` - Get all orders (admin only)
- `PUT /api/orders/:id/status` - Update order status (admin only)

## Security Notes

- Never commit `.env` or `firebase-service-account.json` to version control
- Admin routes are protected with Firebase authentication
- File uploads are validated and stored in Firebase Storage
- CORS is enabled for local development

## Future Enhancements

- Payment gateway integration (Razorpay/Stripe)
- Email notifications for orders
- Product reviews and ratings
- Wishlist functionality
- Advanced search and filtering
- Order tracking
- Admin analytics dashboard

## License

MIT

## Support

For issues or questions, please contact the development team.
