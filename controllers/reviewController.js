import reviewModel from "../models/reviewModel.js";
import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";

// Create a new review
export const createReviewController = async (req, res) => {
    try {
        const { productId, rating, comment } = req.body;
        const userId = req.user._id;

        // Validate input
        if (!productId || !rating || !comment) {
            return res.status(400).send({
                success: false,
                message: "Product ID, rating, and comment are required"
            });
        }

        // Check if product exists
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).send({
                success: false,
                message: "Product not found"
            });
        }

        // Check if user already reviewed this product
        const existingReview = await reviewModel.findOne({ product: productId, user: userId });
        if (existingReview) {
            return res.status(400).send({
                success: false,
                message: "You have already reviewed this product"
            });
        }

        // Check if user purchased this product (optional - can be enabled later)
        // const hasPurchased = await orderModel.findOne({
        //     buyer: userId,
        //     'products.product': productId,
        //     status: 'delivered'
        // });

        // Create review
        const review = new reviewModel({
            product: productId,
            user: userId,
            rating,
            comment,
            verifiedPurchase: false // Set to true if purchase verification is enabled
        });

        await review.save();

        // Update product with review reference
        product.reviews.push(review._id);

        // Recalculate average rating
        const allReviews = await reviewModel.find({ product: productId, isApproved: true });
        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        product.avgRating = avgRating;
        product.numReviews = allReviews.length;

        await product.save();

        res.status(201).send({
            success: true,
            message: "Review created successfully",
            review
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error creating review",
            error: error.message
        });
    }
};

// Get reviews for a product
export const getProductReviewsController = async (req, res) => {
    try {
        const { productId } = req.params;

        const reviews = await reviewModel
            .find({ product: productId, isApproved: true })
            .populate('user', 'name')
            .sort({ createdAt: -1 });

        res.status(200).send({
            success: true,
            reviews,
            count: reviews.length
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error fetching reviews",
            error: error.message
        });
    }
};

// Update a review
export const updateReviewController = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { rating, comment } = req.body;
        const userId = req.user._id;

        const review = await reviewModel.findById(reviewId);

        if (!review) {
            return res.status(404).send({
                success: false,
                message: "Review not found"
            });
        }

        // Check if user owns this review
        if (review.user.toString() !== userId.toString()) {
            return res.status(403).send({
                success: false,
                message: "Unauthorized to update this review"
            });
        }

        review.rating = rating || review.rating;
        review.comment = comment || review.comment;

        await review.save();

        // Recalculate product average rating
        const product = await productModel.findById(review.product);
        const allReviews = await reviewModel.find({ product: review.product, isApproved: true });
        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

        product.avgRating = avgRating;
        await product.save();

        res.status(200).send({
            success: true,
            message: "Review updated successfully",
            review
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error updating review",
            error: error.message
        });
    }
};

// Delete a review
export const deleteReviewController = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const userId = req.user._id;

        const review = await reviewModel.findById(reviewId);

        if (!review) {
            return res.status(404).send({
                success: false,
                message: "Review not found"
            });
        }

        // Check if user owns this review or is admin
        if (review.user.toString() !== userId.toString() && req.user.role !== 1) {
            return res.status(403).send({
                success: false,
                message: "Unauthorized to delete this review"
            });
        }

        const productId = review.product;

        await reviewModel.findByIdAndDelete(reviewId);

        // Remove review from product and recalculate rating
        const product = await productModel.findById(productId);
        product.reviews = product.reviews.filter(r => r.toString() !== reviewId);

        const allReviews = await reviewModel.find({ product: productId, isApproved: true });
        const avgRating = allReviews.length > 0
            ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
            : 0;

        product.avgRating = avgRating;
        product.numReviews = allReviews.length;

        await product.save();

        res.status(200).send({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error deleting review",
            error: error.message
        });
    }
};
