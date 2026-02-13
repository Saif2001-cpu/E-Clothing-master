import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/auth';
import './WishlistButton.css';

const WishlistButton = ({ productId, className = '' }) => {
    const [auth] = useAuth();
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (auth?.token && productId) {
            checkWishlist();
        }
    }, [auth, productId]);

    const checkWishlist = async () => {
        try {
            const { data } = await axios.get(
                `/api/v1/wishlist/check/${productId}`,
                {
                    headers: {
                        Authorization: auth?.token
                    }
                }
            );
            setIsInWishlist(data.isInWishlist);
        } catch (error) {
            console.log(error);
        }
    };

    const toggleWishlist = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!auth?.token) {
            toast.error('Please login to add to wishlist');
            return;
        }

        try {
            setLoading(true);

            if (isInWishlist) {
                // Remove from wishlist
                const { data } = await axios.delete(
                    `/api/v1/wishlist/remove/${productId}`,
                    {
                        headers: {
                            Authorization: auth?.token
                        }
                    }
                );

                if (data.success) {
                    setIsInWishlist(false);
                    toast.success('Removed from wishlist');
                }
            } else {
                // Add to wishlist
                const { data } = await axios.post(
                    '/api/v1/wishlist/add',
                    { productId },
                    {
                        headers: {
                            Authorization: auth?.token
                        }
                    }
                );

                if (data.success) {
                    setIsInWishlist(true);
                    toast.success('Added to wishlist');
                }
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || 'Error updating wishlist');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            className={`wishlist-btn ${isInWishlist ? 'active' : ''} ${className}`}
            onClick={toggleWishlist}
            disabled={loading}
            title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill={isInWishlist ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                className="heart-icon"
            >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
        </button>
    );
};

export default WishlistButton;
