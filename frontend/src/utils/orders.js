// Purchases and rentals come back from the API with different field names.
export const isRental = (order) => order.order_type === 'rental_order';
export const orderTypeLabel = (order) => (isRental(order) ? 'Equipment rental' : 'Purchase');
export const orderStatus = (order) => (isRental(order) ? order.rental_status : order.order_status);

export const orderTotal = (order) =>
    (isRental(order) ? order.rental_total_amount ?? order.total_amount : order.grand_total) ?? order.amount ?? 0;

// For a seller's orders, where `status` covers only the seller's own part.
export const isNewOrder = (order) => ['pending', 'quote'].includes(order.status);
export const isClosedOrder = (order) => ['delivered', 'completed', 'cancelled', 'no_show'].includes(order.status);

const COMMON = {
    discount_amount: 0,
    cancelled_at: null,
    cancellation_reason: null,
    payment_method: 'cod',
    payment_status: 'pending',
};

export function buildPurchasePayload(cart, address) {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return {
        ...COMMON,
        ...address,
        order_type: 'purchased_order',
        address_type: 'shipping',
        amount: subtotal,
        transaction_id: `COD-${Date.now()}`,
        subtotal,
        grand_total: subtotal,
        order_status: 'pending',
        required_date: null,
        shipped_date: null,
        shipping_fee: 0,
        cart: cart.map((item) => ({
            purchased_product_id: item.product_id,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
        })),
    };
}

export function buildRentalPayload(product, { address, days, baseAmount }) {
    return {
        ...COMMON,
        ...address,
        order_type: 'rental_order',
        rental_product_id: product.product_id,
        address_type: 'pickup',
        amount: baseAmount,
        transaction_id: `COD-${Date.now()}`,
        actual_pickup_date: null,
        actual_dropoff_date: null,
        rental_status: 'quote',
        pickup_status: 'pending',
        dropoff_status: 'pending',
        base_rental_amount: baseAmount,
        tax_amount: 0,
        insurance_total: 0,
        total_amount: baseAmount,
        refund_amount: 0,
        days,
    };
}
