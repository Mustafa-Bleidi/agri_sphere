import { getSellerOrders, updateSellerOrder } from '../api/sellerOrders';
import { getErrorMessage } from '../utils/errors';
import { isNewOrder } from '../utils/orders';
import useList from './useList';

/**
 * Orders placed for the seller's products. `onChanged` runs after a status
 * change, because that can also change the stock or free the equipment.
 */
export default function useSellerOrders(onChanged) {
    const { items: orders, loading, error, reload, update } = useList(getSellerOrders, { errorText: 'Could not load your orders. Please try again.' });

    /** Resolves to an error message, or '' when saved. */
    const updateStatus = async (id, status) => {
        try {
            const updated = await updateSellerOrder(id, status);
            update((prev) => prev.map((order) => (order.order_id === id ? updated : order)));
            onChanged?.();
            return '';
        } catch (err) {
            return getErrorMessage(err, 'Could not update this order. Please try again.');
        }
    };

    return { orders, loading, error, reload, updateStatus, newCount: orders.filter(isNewOrder).length };
}
