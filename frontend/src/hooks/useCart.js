import { useState } from 'react';

export default function useCart() {
    const [items, setItems] = useState([]);

    const setQuantity = (id, quantity) =>
        setItems((prev) => prev.map((item) => (item.product_id === id ? { ...item, quantity } : item)));

    const add = (product) =>
        setItems((prev) => {
            const id = product.product_id;

            if (prev.some((item) => item.product_id === id)) {
                return prev.map((item) =>
                    item.product_id === id ? { ...item, quantity: Math.min(item.quantity + 1, item.maxQuantity) } : item
                );
            }

            return [
                ...prev,
                {
                    product_id: id,
                    name: product.name,
                    price: Number(product.price ?? 0),
                    quantity: 1,
                    // Untracked stock (null) has no upper limit.
                    maxQuantity: product.stock_quantity == null ? Infinity : Number(product.stock_quantity),
                },
            ];
        });

    return {
        items,
        count: items.reduce((sum, item) => sum + item.quantity, 0),
        add,
        setQuantity,
        remove: (id) => setItems((prev) => prev.filter((item) => item.product_id !== id)),
        clear: () => setItems([]),
    };
}
