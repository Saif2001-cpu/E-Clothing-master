import express from "express";
import passport from "../config/passport.js";
import {
    registerController,
    loginController,
    testController,
    forgotPasswordController,
    updateProfileController,
    getOrdersController,
} from "../controllers/authController.js";
import { isAdmin, requireSignIn } from "../middlewares/authMiddleware.js";
import JWT from "jsonwebtoken";

//router object
const router = express.Router();

//routing
//REGISTER || METHOD POST
// router.post("/register", registerController);

//LOGIN || POST
router.post("/login", loginController);

//Forgot Password || POST
// router.post("/forgot-password", forgotPasswordController);

// ===================================
// GOOGLE OAUTH ROUTES
// ===================================

// Initiate Google OAuth
router.get('/google',
    passport.authenticate('google', {
        scope: ['profile', 'email']
    })
);

// Google OAuth callback
router.get('/google/callback',
    passport.authenticate('google', {
        failureRedirect: '/login',
        session: false
    }),
    (req, res) => {
        try {
            // Generate JWT token for the authenticated user
            const token = JWT.sign(
                { _id: req.user._id },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            // Redirect to frontend with token
            // In production (or when running on same port), use relative path
            // In dev (concurrently), we might need localhost:3000
            const clientUrl = process.env.CLIENT_URL || '';
            // If CLIENT_URL is not set, it defaults to empty string, making it a relative path (e.g. /auth/google/success)
            // which works when backend serves frontend.

            res.redirect(`${clientUrl}/auth/google/success?token=${token}&user=${encodeURIComponent(JSON.stringify({
                _id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role,
                profilePicture: req.user.profilePicture
            }))}`);
        } catch (error) {
            console.error('OAuth callback error:', error);
            const clientUrl = process.env.CLIENT_URL || '';
            res.redirect(`${clientUrl}/login?error=auth_failed`);
        }
    }
);

// Get current authenticated user
router.get('/current-user', requireSignIn, (req, res) => {
    res.status(200).send({
        success: true,
        user: req.user
    });
});

//test routes
router.get("/test", requireSignIn, isAdmin, testController);

//protected User route auth
router.get("/user-auth", requireSignIn, (req, res) => {
    res.status(200).send({ ok: true });
});

//protected Admin route auth
router.get("/admin-auth", requireSignIn, isAdmin, (req, res) => {
    res.status(200).send({ ok: true });
});

//update profile

router.get('/profile', requireSignIn, updateProfileController);


//orders
router.get('/orders', requireSignIn, getOrdersController);

export default router;