import { useCallback, useState } from 'react';
import { getConsultations } from '../api/consultations';
import usePolling from './usePolling';

const REFRESH_SECONDS = 30;

/** The signed-in farmer's or engineer's consultations, kept fresh for new messages and calls. */
export default function useConsultations() {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const reload = useCallback(
        () =>
            getConsultations()
                .then((data) => {
                    setConsultations(data);
                    setError('');
                })
                .catch(() => setError('Could not load your consultations. Please try again.'))
                .finally(() => setLoading(false)),
        []
    );

    usePolling(reload, REFRESH_SECONDS);

    return {
        consultations,
        loading,
        error,
        reload,
        pending: consultations.filter(({ status }) => status === 'pending'),
        unreadCount: consultations.reduce((sum, item) => sum + item.unread_count, 0),
    };
}
