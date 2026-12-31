import React from 'react';
import { Bell, ClipboardList, Clock, MessageSquare, Package, ShoppingCart, Stethoscope } from 'lucide-react';
import { Button, Columns, EmptyState, PageHeader, Panel, RowList, StatGrid, StatusBadge } from '../../components/ui';
import { formatPrice } from '../../utils/format';
import { orderStatus, orderTotal, orderTypeLabel } from '../../utils/orders';

const ACTIONS = [
    { key: 'market', to: '/farmer/marketplace', icon: ShoppingCart, title: 'Browse the marketplace', meta: 'Seeds, supplies and equipment rental' },
    { key: 'doctor', to: '/farmer/diagnosis', icon: Stethoscope, title: 'Diagnose a plant', meta: 'Upload a photo, get advice' },
    { key: 'consult', to: '/farmer/consultations', icon: MessageSquare, title: 'Ask an engineer', meta: 'Chat about your crops' },
    { key: 'alerts', to: '/farmer/alerts', icon: Bell, title: 'Check smart alerts', meta: 'Weather and irrigation' },
];

const OPEN_STATUSES = ['pending', 'quote'];

function FarmerHome({ userName, orders, cartCount }) {
    const { list, loading } = orders;
    const waiting = list.filter((order) => OPEN_STATUSES.includes(orderStatus(order))).length;

    return (
        <>
            <PageHeader title={`Welcome back, ${userName}`} />

            <StatGrid
                items={[
                    { label: 'Total orders', value: loading ? '…' : list.length, icon: Package },
                    { label: 'Awaiting confirmation', value: loading ? '…' : waiting, icon: Clock },
                    { label: 'Items in cart', value: cartCount, icon: ShoppingCart },
                ]}
            />

            <Columns>
                <Panel
                    title="Recent orders"
                    action={list.length > 0 && <Button to="/farmer/orders" variant="secondary" size="sm">View all</Button>}
                >
                    {!loading && list.length === 0 ? (
                        <EmptyState icon={ClipboardList} title="No orders yet">Your purchases and rentals will show up here.</EmptyState>
                    ) : (
                        <RowList
                            items={list.slice(0, 4).map((order) => ({
                                key: order.order_id,
                                to: `/farmer/orders/${order.order_id}`,
                                title: orderTypeLabel(order),
                                meta: `Order #${order.order_id}, ${formatPrice(orderTotal(order))}`,
                                aside: <StatusBadge status={orderStatus(order)} />,
                            }))}
                        />
                    )}
                </Panel>

                <Panel title="What do you need today?"><RowList items={ACTIONS} /></Panel>
            </Columns>
        </>
    );
}

export default FarmerHome;
