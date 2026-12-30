import React from 'react';
import { Star } from 'lucide-react';
import styles from './Rating.module.css';

function Rating({ value, size = 18 }) {
    return (
        <span className={styles.rating} role="img" aria-label={`${value} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={size} className={star <= Math.round(value) ? styles.filled : styles.empty} />
            ))}
        </span>
    );
}

/** Share of reviews per star, five down to one. */
export function RatingBars({ ratings }) {
    return (
        <ul className={styles.bars}>
            {[5, 4, 3, 2, 1].map((star) => {
                const count = ratings.filter((rating) => rating === star).length;
                const percent = ratings.length ? Math.round((count / ratings.length) * 100) : 0;

                return (
                    <li key={star} className={styles.bar}>
                        <span className={styles.barLabel}>{star} star</span>
                        <span className={styles.track} aria-hidden="true">
                            <span className={styles.fill} style={{ width: `${percent}%` }} />
                        </span>
                        <span className={styles.barValue}>{percent}%</span>
                    </li>
                );
            })}
        </ul>
    );
}

export default Rating;
