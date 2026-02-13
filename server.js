import "dotenv/config";
import express from "express";
import colors from "colors";
import morgan from "morgan";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoute.js";
import categoryRoute from './routes/categoryRoute.js';
import productRoute from './routes/productRoute.js';
import reviewRoute from './routes/reviewRoute.js';
import wishlistRoute from './routes/wishlistRoute.js';
import formidable from 'express-formidable';
import cors from 'cors';
import session from 'express-session';
import passport from './config/passport.js';

//config
// dotenv.config();
//rest object

//database config
connectDB();
const app = express();

//middleware
app.use(cors({
    origin: 'http://localhost:3000', // Replace with your frontend URL
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

// Session middleware (required for passport)
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());


//routes
app.use("/api/v1/auth", authRoutes);
app.use('/api/v1/category', categoryRoute);
app.use('/api/v1/product', productRoute);
app.use('/api/v1/review', reviewRoute);
app.use('/api/v1/wishlist', wishlistRoute);

//rest api
app.get('/', (req, res) => {
    res.send("<h1>  Welcome to ecommerce app</h1>");
});


//PORT 
const PORT = process.env.PORT || 3001;

process.on('uncaughtException', function (err) {
    console.log(err);
});

//listen
app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`.bgCyan.white);
})