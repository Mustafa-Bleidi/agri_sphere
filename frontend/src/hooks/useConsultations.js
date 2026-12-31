import { getConsultations } from '../api/consultations';
import useList from './useList';

/** The signed-in farmer's or engineer's consultations, kept fresh for new messages and calls. */
export default function useConsultations() {
    const { items: consultations, loading, error, reload } = useList(getConsultations, {
        errorText: 'Could not load your consultations. Please try again.',
        refreshSeconds: 30,
    });

    return {
        consultations,
        loading,
        error,
        reload,
        pending: consultations.filter(({ status }) => status === 'pending'),
        unreadCount: consultations.reduce((sum, item) => sum + item.unread_count, 0),
    };
}
