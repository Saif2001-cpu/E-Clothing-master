import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: false, // Optional for OAuth users
    },
    phone: {
        type: String,
        required: false, // Optional for OAuth users
    },
    address: {
        type: {},
        required: false, // Optional for OAuth users
    },
    answer: {
        type: String,
        required: false, // Optional for OAuth users
    },
    role: {
        type: Number,
        default: 0,
    },
    wishlist: [{
        type: mongoose.ObjectId,
        ref: 'Product'
    }],
    // Google OAuth fields
    googleId: {
        type: String,
        unique: true,
        sparse: true, // Allows null values for non-OAuth users
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local'
    },
    profilePicture: {
        type: String, // URL from Google
    }
}, {
    timestamps: true,
});

export default mongoose.model("User", userSchema);
