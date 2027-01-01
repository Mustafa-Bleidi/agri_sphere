import { useCallback, useRef, useState } from 'react';
import usePolling from './usePolling';

/**
 * Loads a list and keeps it. Pass a stable `fetcher`.
 * `reload()` loads it again, `refreshSeconds` does so repeatedly, and
 * `update(change)` applies a change that the server already confirmed.
 */
export default function useList(fetcher, { errorText = 'Could not load this list. Please try again.', refreshSeconds = 0 } = {}) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    // Answers can arrive out of order. An older one must not undo a newer state.
    const latest = useRef(0);

    const reload = useCallback(async () => {
        latest.current += 1;
        const request = latest.current;

        try {
            const data = await fetcher();
            if (request !== latest.current) return;
            setItems(data);
            setError('');
        } catch {
            if (request !== latest.current) return;
            setError(errorText);
        }

        setLoading(false);
    }, [fetcher, errorText]);

    const update = useCallback((change) => {
        latest.current += 1;
        setItems(change);
        setLoading(false);
    }, []);

    usePolling(reload, refreshSeconds);

    return { items, loading, error, reload, update };
}
