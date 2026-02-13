import express from "express";
import { requireSignIn } from "../middlewares/authMiddleware.js";
import {
    createReviewController,
    getProductReviewsController,
    updateReviewController,
    deleteReviewController
} from "../controllers/reviewController.js";

const router = express.Router();

// Create a review (requires authentication)
router.post('/create', requireSignIn, createReviewController);

// Get reviews for a product (public)
router.get('/product/:productId', getProductReviewsController);

// Update a review (requires authentication)
router.put('/update/:reviewId', requireSignIn, updateReviewController);

// Delete a review (requires authentication)
router.delete('/delete/:reviewId', requireSignIn, deleteReviewController);

export default router;
