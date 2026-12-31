import { useCallback, useEffect, useState } from 'react';

/** Loads a list once and again on `reload()`. Pass a stable `fetcher`. */
export default function useList(fetcher) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const reload = useCallback(
        () =>
            fetcher()
                .then((data) => {
                    setItems(data);
                    setError('');
                })
                .catch(() => setError('Could not load this list. Please try again.'))
                .finally(() => setLoading(false)),
        [fetcher]
    );

    useEffect(() => {
        reload();
    }, [reload]);

    return { items, loading, error, reload };
}
