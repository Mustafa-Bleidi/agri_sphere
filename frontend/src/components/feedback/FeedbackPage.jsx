import React, { useState } from 'react';
import { MessageSquareOff, MessagesSquare, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { averageRating } from '../../utils/format';
import { Badge, Columns, EmptyState, Notice, PageHeader, Panel, Rating, RatingBars, Segmented, StatGrid } from '../ui';
import styles from './FeedbackPage.module.css';

/**
 * Ratings overview shared by dealers and engineers.
 * reviews: [{ id, farmer, subject, date, rating, type }]
 * filters: optional [{ value, label }] matched against review.type
 */
function FeedbackPage({ description, reviews, filters }) {
    const [filter, setFilter] = useState('all');

    const visible = filter === 'all' ? reviews : reviews.filter((review) => review.type === filter);
    const labels = Object.fromEntries((filters ?? []).map(({ value, label }) => [value, label]));

    return (
        <>
            <PageHeader title="Feedback" description={description} />
            <Notice>Sample data. Farmer reviews will appear here once the service is connected.</Notice>

            <StatGrid
                items={[
                    { label: 'Average rating', value: averageRating(reviews), note: <Rating value={Number(averageRating(reviews))} />, icon: Star },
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

                    {visible.length === 0 ? (
                        <EmptyState icon={MessageSquareOff} title="No reviews here yet" />
                    ) : (
                        <ul className={styles.list}>
                            {visible.map(({ id, farmer, subject, date, rating, type }) => (
                                <li key={id} className={styles.review}>
                                    <div>
                                        <p className={styles.farmer}>{farmer}</p>
                                        <p className={styles.meta}>{[subject, date].filter(Boolean).join(', ')}</p>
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
