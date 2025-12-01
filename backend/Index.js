require('dotenv').config(); // Load .env first

const express = require("express");
const app = express();
const helmet = require("helmet");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const port = process.env.PORT || 4000;

// ===== MongoDB Connection =====
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(() => console.log("✅ MongoDB connected successfully"))
    .catch(err => {
        console.error("❌ MongoDB connection error:", err);
        process.exit(1); // Stop server if DB fails
    });

// ===== Ensure upload/images directory exists =====
const dir = path.join(__dirname, "upload", "images");
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}

// ===== Middleware =====
// Helmet with crossOriginResourcePolicy set to allow images from other origins
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Allowed origins for CORS (frontend and admin panel)
const allowedOrigins = [
    "http://localhost:5173", // Frontend React (Vite default)
    "http://localhost:3000"  // Admin panel React (or whatever port)
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like Postman)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = `The CORS policy for this site does not allow access from the specified Origin: ${origin}`;
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    credentials: true
}));

app.use(express.json());

// Serve uploaded images statically
app.use('/images', express.static(dir));

// ===== Import Routes =====
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

// ===== Root Route =====
app.get("/", (req, res) => {
    res.send("🚀 Express App is Running");
});

// ===== Global Error Handler =====
app.use((err, req, res, next) => {
    console.error("Unhandled Error:", err.stack);
    res.status(500).json({ error: "Something went wrong" });
});

// ===== Start Server =====
app.listen(port, () => {
    console.log(`✅ Server running on port ${port}`);
});
