import React from 'react';
import { ClipboardList, ShoppingBasket, Tractor } from 'lucide-react';
import { Button, EmptyState, Notice, PageHeader, Panel, RowList, Skeleton, StatusBadge } from '../../components/ui';
import { formatPrice } from '../../utils/format';
import { isRental, orderStatus, orderTotal, orderTypeLabel } from '../../utils/orders';

function FarmerOrders({ orders: { list, loading, error }, onRetry }) {
    return (
        <>
            <PageHeader title="My orders" description="Track your purchases and equipment rentals." />

            {loading && <Skeleton count={4} label="Loading your orders" />}
            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>}>{error}</Notice>}

            {!loading && !error && list.length === 0 && (
                <Panel>
                    <EmptyState icon={ClipboardList} title="No orders yet" action={<Button to="/farmer/marketplace">Browse the marketplace</Button>}>
                        Your purchases and rentals will show up here.
                    </EmptyState>
                </Panel>
            )}

            {list.length > 0 && (
                <Panel>
                    <RowList
                        items={list.map((order) => ({
                            key: order.order_id,
                            to: `/farmer/orders/${order.order_id}`,
                            icon: isRental(order) ? Tractor : ShoppingBasket,
                            title: orderTypeLabel(order),
                            meta: `Order #${order.order_id}`,
                            aside: <><StatusBadge status={orderStatus(order)} /><span>{formatPrice(orderTotal(order))}</span></>,
                        }))}
                    />
                </Panel>
            )}
        </>
    );
}

export default FarmerOrders;
