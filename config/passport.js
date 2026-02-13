import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import userModel from '../models/userModel.js';

// Serialize user for session
passport.serializeUser((user, done) => {
    done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await userModel.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

// Only configure Google OAuth if credentials are provided
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id_here') {

    console.log('✅ Google OAuth is configured');

    // Google OAuth Strategy
    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/v1/auth/google/callback',
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    // Check if user already exists with this Google ID
                    let user = await userModel.findOne({ googleId: profile.id });

                    if (user) {
                        // User exists, return user
                        return done(null, user);
                    }

                    // Check if user exists with same email (from traditional registration)
                    user = await userModel.findOne({ email: profile.emails[0].value });

                    if (user) {
                        // Link Google account to existing user
                        user.googleId = profile.id;
                        user.authProvider = 'google';
                        user.profilePicture = profile.photos[0]?.value;
                        await user.save();
                        return done(null, user);
                    }

                    // Create new user
                    const newUser = new userModel({
                        name: profile.displayName,
                        email: profile.emails[0].value,
                        googleId: profile.id,
                        authProvider: 'google',
                        profilePicture: profile.photos[0]?.value,
                        role: 0, // Regular user by default
                    });

                    await newUser.save();
                    done(null, newUser);
                } catch (error) {
                    console.error('Error in Google Strategy:', error);
                    done(error, null);
                }
            }
        )
    );
} else {
    console.log('⚠️  Google OAuth is NOT configured. Please add credentials to .env file.');
    console.log('   See google_oauth_setup.md for instructions.');
}

export default passport;

