import React from 'react';
import { Rate } from 'antd';
import './StarRating.css';

const StarRating = ({ rating, size = 20, showText = true, count = 0 }) => {
    return (
        <div className="star-rating-container">
            <Rate
                disabled
                value={rating}
                allowHalf
                style={{ fontSize: size, color: 'var(--accent)' }}
            />
            {showText && (
                <span className="rating-text">
                    {rating > 0 ? rating.toFixed(1) : 'No ratings'}
                    {count > 0 && ` (${count})`}
                </span>
            )}
        </div>
    );
};

export default StarRating;
