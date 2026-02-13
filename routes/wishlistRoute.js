import express from "express";
import { requireSignIn } from "../middlewares/authMiddleware.js";
import {
    addToWishlistController,
    removeFromWishlistController,
    getWishlistController,
    checkWishlistController
} from "../controllers/wishlistController.js";

const router = express.Router();

// All wishlist routes require authentication

// Add product to wishlist
router.post('/add', requireSignIn, addToWishlistController);

// Remove product from wishlist
router.delete('/remove/:productId', requireSignIn, removeFromWishlistController);

// Get user's wishlist
router.get('/get', requireSignIn, getWishlistController);

// Check if product is in wishlist
router.get('/check/:productId', requireSignIn, checkWishlistController);

export default router;
