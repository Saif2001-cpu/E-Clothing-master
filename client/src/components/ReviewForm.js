import React, { useState } from 'react';
import { Rate } from 'antd';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/auth';
import './ReviewForm.css';

const ReviewForm = ({ productId, onReviewSubmitted }) => {
    const [auth] = useAuth();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!auth?.token) {
            toast.error('Please login to submit a review');
            return;
        }

        if (rating === 0) {
            toast.error('Please select a rating');
            return;
        }

        if (comment.trim().length < 10) {
            toast.error('Review must be at least 10 characters');
            return;
        }

        try {
            setLoading(true);
            const { data } = await axios.post(
                '/api/v1/review/create',
                { productId, rating, comment },
                {
                    headers: {
                        Authorization: auth?.token
                    }
                }
            );

            if (data.success) {
                toast.success('Review submitted successfully!');
                setRating(0);
                setComment('');
                if (onReviewSubmitted) {
                    onReviewSubmitted();
                }
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || 'Error submitting review');
        } finally {
            setLoading(false);
        }
    };

    if (!auth?.token) {
        return (
            <div className="review-form-login">
                <p>Please login to write a review</p>
            </div>
        );
    }

    return (
        <div className="review-form-container">
            <h3>Write a Review</h3>
            <form onSubmit={handleSubmit} className="review-form">
                <div className="form-group">
                    <label>Your Rating *</label>
                    <Rate
                        value={rating}
                        onChange={setRating}
                        style={{ fontSize: 28, color: 'var(--accent)' }}
                    />
                </div>

                <div className="form-group">
                    <label>Your Review *</label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience with this product..."
                        rows={5}
                        maxLength={1000}
                        required
                    />
                    <span className="char-count">{comment.length}/1000</span>
                </div>

                <button
                    type="submit"
                    className="btn-submit-review"
                    disabled={loading}
                >
                    {loading ? 'Submitting...' : 'Submit Review'}
                </button>
            </form>
        </div>
    );
};

export default ReviewForm;
