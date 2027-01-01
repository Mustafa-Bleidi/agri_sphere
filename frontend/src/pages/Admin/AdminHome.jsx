import React from 'react';
import { ClipboardList, Clock, Package, Users } from 'lucide-react';

import { Button, Columns, EmptyState, Notice, PageHeader, Panel, RowList, Skeleton, StatGrid, StatusBadge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatPrice, humanize } from '../../utils/format';
import { orderStatus, orderTotal, orderTypeLabel } from '../../utils/orders';

const WAITING = ['pending', 'quote'];

function AdminHome({ users, orders, products }) {
    const { user } = useAuth();
    const failed = [users, orders, products].filter(({ error }) => error);
    const show = ({ loading, error }, value) => (loading ? '…' : error ? '–' : value);
    const countRole = (role) => users.items.filter(({ roles }) => roles?.[0]?.name === role).length;

    return (
        <>
            <PageHeader title={`Welcome back, ${user?.name}`} />

            {failed.length > 0 && (
                <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={() => failed.forEach(({ reload }) => reload())}>Try again</Button>}>
                    Some figures could not be loaded.
                </Notice>
            )}

            <StatGrid
                items={[
                    { label: 'Users', value: show(users, users.items.length), icon: Users },
                    { label: 'Products', value: show(products, products.items.length), icon: Package },
                    { label: 'Orders', value: show(orders, orders.items.length), icon: ClipboardList },
                    { label: 'Waiting for a seller', value: show(orders, orders.items.filter((order) => WAITING.includes(orderStatus(order))).length), icon: Clock },
                ]}
            />

            <Columns>
                <Panel title="Latest orders" action={<Button to="/admin/orders" variant="secondary" size="sm">View all</Button>}>
                    {orders.loading && <Skeleton label="Loading the orders" />}
                    {!orders.loading && !orders.error && orders.items.length === 0 && <EmptyState icon={ClipboardList} title="No orders yet" />}
                    <RowList
                        items={orders.items.slice(0, 5).map((order) => ({
                            key: order.order_id,
                            title: `Order #${order.order_id}`,
                            meta: `${orderTypeLabel(order)}, ${formatDate(order.created_at)}`,
                            aside: <><StatusBadge status={orderStatus(order)} /><span>{formatPrice(orderTotal(order))}</span></>,
                        }))}
                    />
                </Panel>

                <Panel title="Users by role" action={<Button to="/admin/users" variant="secondary" size="sm">Manage</Button>}>
                    <RowList items={['farmer', 'engineer', 'dealer', 'admin', 'superadmin'].map((role) => ({ key: role, title: humanize(role), aside: show(users, countRole(role)) }))} />
                </Panel>
            </Columns>
        </>
    );
}

export default AdminHome;
