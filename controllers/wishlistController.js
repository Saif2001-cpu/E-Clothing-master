import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";

// Add product to wishlist
export const addToWishlistController = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.user._id;

        // Check if product exists
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).send({
                success: false,
                message: "Product not found"
            });
        }

        // Get user and check if product already in wishlist
        const user = await userModel.findById(userId);

        if (user.wishlist.includes(productId)) {
            return res.status(400).send({
                success: false,
                message: "Product already in wishlist"
            });
        }

        // Add to wishlist
        user.wishlist.push(productId);
        await user.save();

        res.status(200).send({
            success: true,
            message: "Product added to wishlist",
            wishlist: user.wishlist
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error adding to wishlist",
            error: error.message
        });
    }
};

// Remove product from wishlist
export const removeFromWishlistController = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.user._id;

        const user = await userModel.findById(userId);

        // Remove from wishlist
        user.wishlist = user.wishlist.filter(
            id => id.toString() !== productId.toString()
        );

        await user.save();

        res.status(200).send({
            success: true,
            message: "Product removed from wishlist",
            wishlist: user.wishlist
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error removing from wishlist",
            error: error.message
        });
    }
};

// Get user's wishlist
export const getWishlistController = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await userModel
            .findById(userId)
            .populate({
                path: 'wishlist',
                select: 'name price slug category avgRating numReviews'
            });

        res.status(200).send({
            success: true,
            wishlist: user.wishlist,
            count: user.wishlist.length
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error fetching wishlist",
            error: error.message
        });
    }
};

// Check if product is in wishlist
export const checkWishlistController = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.user._id;

        const user = await userModel.findById(userId);
        const isInWishlist = user.wishlist.includes(productId);

        res.status(200).send({
            success: true,
            isInWishlist
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            success: false,
            message: "Error checking wishlist",
            error: error.message
        });
    }
};
