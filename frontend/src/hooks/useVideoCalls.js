import { useCallback, useEffect, useState } from 'react';
import { getCalls } from '../api/calls';

export default function useVideoCalls() {
    const [calls, setCalls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const reload = useCallback(
        () =>
            getCalls()
                .then((data) => {
                    setCalls(data);
                    setError('');
                })
                .catch(() => setError('Could not load your calls. Please try again.'))
                .finally(() => setLoading(false)),
        []
    );

    useEffect(() => {
        reload();
    }, [reload]);

    return { calls, loading, error, reload };
}
