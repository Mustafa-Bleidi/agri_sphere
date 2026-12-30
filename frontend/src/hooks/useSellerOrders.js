import { useCallback, useEffect, useState } from 'react';
import { getSellerOrders, updateSellerOrder } from '../api/sellerOrders';
import { getErrorMessage } from '../utils/errors';
import { isNewOrder } from '../utils/orders';

/**
 * Orders placed for the seller's products. `onChanged` runs after a status
 * change, because that can also change the stock or free the equipment.
 */
export default function useSellerOrders(onChanged) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const reload = useCallback(
        () =>
            getSellerOrders()
                .then((data) => {
                    setOrders(data);
                    setError('');
                })
                .catch(() => setError('Could not load your orders. Please try again.'))
                .finally(() => setLoading(false)),
        []
    );

    useEffect(() => {
        reload();
    }, [reload]);

    /** Resolves to an error message, or '' when saved. */
    const updateStatus = async (id, status) => {
        try {
            const updated = await updateSellerOrder(id, status);
            setOrders((prev) => prev.map((order) => (order.order_id === id ? updated : order)));
            onChanged?.();
            return '';
        } catch (err) {
            return getErrorMessage(err, 'Could not update this order. Please try again.');
        }
    };

    return { orders, loading, error, reload, updateStatus, newCount: orders.filter(isNewOrder).length };
}
