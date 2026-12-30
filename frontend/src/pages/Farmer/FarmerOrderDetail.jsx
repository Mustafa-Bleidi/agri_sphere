import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';

import { getOrderDetails } from '../../api/orders';
import { Button, Notice, PageHeader, Panel, Skeleton, StatusBadge } from '../../components/ui';
import { formatAddress, formatDays, formatPrice, humanize } from '../../utils/format';
import { isRental, orderStatus, orderTotal, orderTypeLabel } from '../../utils/orders';
import styles from './FarmerOrderDetail.module.css';

const PAYMENT_METHODS = { cod: 'Cash on delivery' };

function OrderBody({ order }) {
    const rental = isRental(order);
    const lines = rental
        ? [{ id: 'rental', name: order.rental_product?.product?.name ?? 'Rental equipment', price: formatDays(order.rental_days) }]
        : (order.purchased_order_items ?? []).map((item) => ({
            id: item.purchased_order_item_id,
            name: `${item.name} × ${item.quantity}`,
            price: formatPrice(item.price),
            // Sellers handle their own items, so one can be ahead of the order.
            status: item.status !== order.order_status && item.status,
        }));

    return (
        <>
            <PageHeader title={`Order #${order.order_id}`} description={orderTypeLabel(order)}>
                <StatusBadge status={orderStatus(order)} />
            </PageHeader>

            <Panel title={rental ? 'Equipment' : 'Items'}>
                <ul className={styles.lines}>
                    {lines.map(({ id, name, price, status }) => <li key={id}><span>{name} {status && <StatusBadge status={status} />}</span>{price && <span>{price}</span>}</li>)}
                    <li className={styles.total}><span>Total</span><span>{formatPrice(orderTotal(order))}</span></li>
                </ul>
            </Panel>

            <Panel title="Details">
                <dl className={styles.details}>
                    <div>
                        <dt>{rental ? 'Pickup address' : 'Shipping address'}</dt>
                        <dd>{formatAddress(rental ? order.pickup_address : order.shipping_address)}</dd>
                    </div>
                    <div>
                        <dt>Payment method</dt>
                        <dd>{PAYMENT_METHODS[order.payment_method] ?? humanize(order.payment_method)}</dd>
                    </div>
                    <div>
                        <dt>Payment status</dt>
                        <dd><StatusBadge status={order.payment_status} /></dd>
                    </div>
                </dl>
            </Panel>
        </>
    );
}

function FarmerOrderDetail() {
    const { id } = useParams();
    const [result, setResult] = useState({ order: null, error: '' });

    useEffect(() => {
        let ignore = false;

        getOrderDetails(id)
            .then((order) => !ignore && setResult(order ? { order, error: '' } : { order: null, error: 'We could not find this order.' }))
            .catch(() => !ignore && setResult({ order: null, error: 'Could not load this order. Please try again.' }));

        return () => {
            ignore = true;
        };
    }, [id]);

    return (
        <>
            <div><Button to="/farmer/orders" variant="secondary" size="sm" icon={ArrowLeft}>Back to orders</Button></div>
            {result.error && <Notice tone="danger">{result.error}</Notice>}
            {!result.error && !result.order && <Skeleton label="Loading order" />}
            {result.order && <OrderBody order={result.order} />}
        </>
    );
}

export default FarmerOrderDetail;
