import { useCallback, useEffect, useState } from 'react';
import { getSellerReviews } from '../api/reviews';

export default function useSellerReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const reload = useCallback(
        () =>
            getSellerReviews()
                .then((data) => {
                    setReviews(data);
                    setError('');
                })
                .catch(() => setError('Could not load your reviews. Please try again.'))
                .finally(() => setLoading(false)),
        []
    );

    useEffect(() => {
        reload();
    }, [reload]);

    return { reviews, loading, error, reload };
}
