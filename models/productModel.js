import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
    size: {
        type: String,
        enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'],
        required: true
    },
    color: {
        type: String,
        required: true
    },
    colorHex: {
        type: String, // Hex code for color display
        required: true
    },
    stock: {
        type: Number,
        required: true,
        default: 0
    },
    sku: {
        type: String, // Stock Keeping Unit
        unique: true,
        sparse: true
    }
});

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    slug: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
    },
    category: {
        type: mongoose.ObjectId,
        ref: 'Category',
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
    },
    // Main product photo (backward compatible)
    photo: {
        data: Buffer,
        contentType: String
    },
    // Additional product images
    photos: [{
        data: Buffer,
        contentType: String
    }],
    // Product variants (size/color combinations)
    variants: [variantSchema],
    // Enable variants feature (for backward compatibility)
    hasVariants: {
        type: Boolean,
        default: false
    },
    // Available sizes (for quick filtering)
    availableSizes: [{
        type: String,
        enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size']
    }],
    // Available colors (for quick filtering)
    availableColors: [{
        name: String,
        hex: String
    }],
    // Reviews and ratings
    reviews: [{
        type: mongoose.ObjectId,
        ref: 'Review'
    }],
    avgRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    numReviews: {
        type: Number,
        default: 0
    },
    shipping: {
        type: String
    },
    // Featured product flag
    isFeatured: {
        type: Boolean,
        default: false
    },
    // Brand name
    brand: {
        type: String,
        default: ''
    }
}, { timestamps: true })

// Calculate total stock from variants
productSchema.virtual('totalStock').get(function () {
    if (this.hasVariants && this.variants.length > 0) {
        return this.variants.reduce((total, variant) => total + variant.stock, 0);
    }
    return this.quantity;
});

// Ensure virtuals are included in JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export default mongoose.model('Product', productSchema);