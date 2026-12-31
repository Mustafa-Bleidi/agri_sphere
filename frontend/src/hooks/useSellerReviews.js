import { getSellerReviews } from '../api/reviews';
import useList from './useList';

export default function useSellerReviews() {
    const { items: reviews, loading, error, reload } = useList(getSellerReviews, { errorText: 'Could not load your reviews. Please try again.' });
    return { reviews, loading, error, reload };
}
