import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import axios from 'axios';
import { useAuth } from '../context/auth';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import StarRating from '../components/StarRating';
import '../styles/WishlistStyles.css';

const Wishlist = () => {
    const [auth] = useAuth();
    const navigate = useNavigate();
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (auth?.token) {
            fetchWishlist();
        } else {
            setLoading(false);
        }
    }, [auth]);

    const fetchWishlist = async () => {
        try {
            const { data } = await axios.get('/api/v1/wishlist/get', {
                headers: {
                    Authorization: auth?.token
                }
            });

            if (data.success) {
                setWishlist(data.wishlist);
            }
        } catch (error) {
            console.log(error);
            toast.error('Error fetching wishlist');
        } finally {
            setLoading(false);
        }
    };

    const removeFromWishlist = async (productId) => {
        try {
            const { data } = await axios.delete(
                `/api/v1/wishlist/remove/${productId}`,
                {
                    headers: {
                        Authorization: auth?.token
                    }
                }
            );

            if (data.success) {
                setWishlist(wishlist.filter(item => item._id !== productId));
                toast.success('Removed from wishlist');
            }
        } catch (error) {
            console.log(error);
            toast.error('Error removing from wishlist');
        }
    };

    if (!auth?.token) {
        return (
            <Layout title="Wishlist - Login Required">
                <div className="wishlist-login-required">
                    <h1>Please Login</h1>
                    <p>You need to be logged in to view your wishlist</p>
                    <button
                        className="btn-login"
                        onClick={() => navigate('/login')}
                    >
                        Go to Login
                    </button>
                </div>
            </Layout>
        );
    }

    if (loading) {
        return (
            <Layout title="Wishlist">
                <div className="wishlist-loading">
                    <div className="spinner"></div>
                    <p>Loading your wishlist...</p>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="My Wishlist">
            <div className="wishlist-page">
                <div className="container">
                    <div className="wishlist-header">
                        <h1>My Wishlist</h1>
                        <p className="wishlist-count">
                            {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
                        </p>
                    </div>

                    {wishlist.length === 0 ? (
                        <div className="empty-wishlist">
                            <div className="empty-icon">♡</div>
                            <h2>Your wishlist is empty</h2>
                            <p>Save your favorite items here to buy them later</p>
                            <button
                                className="btn-shop"
                                onClick={() => navigate('/')}
                            >
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="wishlist-grid">
                            {wishlist.map((product) => (
                                <div key={product._id} className="wishlist-item">
                                    <div className="wishlist-item-image">
                                        <img
                                            src={`/api/v1/product/product-photo/${product._id}`}
                                            alt={product.name}
                                            onClick={() => navigate(`/product/${product.slug}`)}
                                        />
                                    </div>
                                    <div className="wishlist-item-details">
                                        <h3 onClick={() => navigate(`/product/${product.slug}`)}>
                                            {product.name}
                                        </h3>
                                        <StarRating
                                            rating={product.avgRating || 0}
                                            count={product.numReviews || 0}
                                            size={16}
                                        />
                                        <p className="wishlist-item-price">
                                            ${product.price}
                                        </p>
                                        <div className="wishlist-item-actions">
                                            <button
                                                className="btn-view"
                                                onClick={() => navigate(`/product/${product.slug}`)}
                                            >
                                                View Details
                                            </button>
                                            <button
                                                className="btn-remove"
                                                onClick={() => removeFromWishlist(product._id)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Wishlist;
