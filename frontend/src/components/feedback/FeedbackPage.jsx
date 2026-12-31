import React, { useEffect, useState } from 'react';
import { MessageSquareOff, MessagesSquare, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { averageRating, formatDate } from '../../utils/format';
import { Badge, Button, Columns, EmptyState, Notice, PageHeader, Panel, Rating, RatingBars, Segmented, Skeleton, StatGrid } from '../ui';
import styles from './FeedbackPage.module.css';

/**
 * Ratings overview shared by dealers and engineers.
 * feedback: from useSellerReviews, reviews are { id, farmer, subject, comment, date, rating, type }
 * filters: optional [{ value, label }] matched against review.type
 */
function FeedbackPage({ description, feedback: { reviews, loading, error, reload }, filters }) {
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        reload();
    }, [reload]);

    const visible = filter === 'all' ? reviews : reviews.filter((review) => review.type === filter);
    const labels = Object.fromEntries((filters ?? []).map(({ value, label }) => [value, label]));

    return (
        <>
            <PageHeader title="Feedback" description={description} />
            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>}

            <StatGrid
                items={[
                    { label: 'Average rating', value: reviews.length ? averageRating(reviews) : '–', note: reviews.length > 0 && <Rating value={Number(averageRating(reviews))} />, icon: Star },
                    { label: 'Total reviews', value: reviews.length, icon: MessagesSquare },
                    { label: '5 star reviews', value: reviews.filter(({ rating }) => rating === 5).length, icon: ThumbsUp },
                    { label: '1 star reviews', value: reviews.filter(({ rating }) => rating === 1).length, icon: ThumbsDown },
                ]}
            />

            <Columns>
                <Panel title={`Farmer reviews (${visible.length})`}>
                    {filters && (
                        <Segmented label="Review type" options={[{ value: 'all', label: 'All' }, ...filters]} value={filter} onChange={setFilter} />
                    )}

                    {loading && <Skeleton label="Loading your reviews" />}
                    {!loading && !error && visible.length === 0 && (
                        <EmptyState icon={MessageSquareOff} title="No reviews here yet">Farmers can rate you after an order or consultation is finished.</EmptyState>
                    )}
                    {visible.length > 0 && (
                        <ul className={styles.list}>
                            {visible.map(({ id, farmer, subject, comment, date, rating, type }) => (
                                <li key={id} className={styles.review}>
                                    <div>
                                        <p className={styles.farmer}>{farmer}</p>
                                        <p className={styles.meta}>{[subject, formatDate(date)].filter(Boolean).join(', ')}</p>
                                        {comment && <p className={styles.comment}>{comment}</p>}
                                    </div>
                                    <div className={styles.side}>
                                        <Rating value={rating} />
                                        {labels[type] && <Badge>{labels[type]}</Badge>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel title="Rating distribution">
                    <RatingBars ratings={reviews.map(({ rating }) => rating)} />
                </Panel>
            </Columns>
        </>
    );
}

export default FeedbackPage;
