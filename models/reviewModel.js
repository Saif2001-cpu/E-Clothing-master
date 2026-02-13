import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    product: {
        type: mongoose.ObjectId,
        ref: 'Product',
        required: true
    },
    user: {
        type: mongoose.ObjectId,
        ref: 'User',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        required: true,
        maxlength: 1000
    },
    // Verified purchase (user bought this product)
    verifiedPurchase: {
        type: Boolean,
        default: false
    },
    // Admin approval status
    isApproved: {
        type: Boolean,
        default: true // Auto-approve by default, can be changed to false for moderation
    },
    // Helpful votes
    helpfulCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Prevent duplicate reviews from same user for same product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
