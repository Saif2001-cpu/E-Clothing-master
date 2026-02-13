import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StarRating from './StarRating';
import './ReviewList.css';

const ReviewList = ({ productId }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const { data } = await axios.get(`/api/v1/review/product/${productId}`);
            if (data.success) {
                setReviews(data.reviews);
            }
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="reviews-loading">Loading reviews...</div>;
    }

    if (reviews.length === 0) {
        return (
            <div className="no-reviews">
                <p>No reviews yet. Be the first to review this product!</p>
            </div>
        );
    }

    return (
        <div className="reviews-list-container">
            <h3>Customer Reviews ({reviews.length})</h3>
            <div className="reviews-list">
                {reviews.map((review) => (
                    <div key={review._id} className="review-item">
                        <div className="review-header">
                            <div className="reviewer-info">
                                <div className="reviewer-avatar">
                                    {review.user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <div className="reviewer-details">
                                    <h4>{review.user?.name}</h4>
                                    <StarRating rating={review.rating} size={16} showText={false} />
                                </div>
                            </div>
                            <div className="review-date">
                                {new Date(review.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </div>
                        </div>
                        <div className="review-content">
                            <p>{review.comment}</p>
                        </div>
                        {review.verifiedPurchase && (
                            <div className="verified-badge">
                                ✓ Verified Purchase
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReviewList;
