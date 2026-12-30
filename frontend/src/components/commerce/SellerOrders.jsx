import React, { useEffect, useState } from 'react';
import { ClipboardList, RefreshCw } from 'lucide-react';

import { formatAddress, formatDate, formatDays, formatPrice } from '../../utils/format';
import { isClosedOrder, isNewOrder, isRental, orderTypeLabel } from '../../utils/orders';
import { Button, ConfirmDialog, EmptyState, Notice, PageHeader, Panel, Segmented, Skeleton, StatusBadge } from '../ui';
import styles from './SellerOrders.module.css';

const GROUPS = [
    { value: 'new', label: 'New', match: isNewOrder, empty: 'No new orders', hint: 'When a farmer orders one of your products, it shows up here.' },
    { value: 'open', label: 'In progress', match: (order) => !isNewOrder(order) && !isClosedOrder(order), empty: 'Nothing in progress', hint: 'Orders you accept move here until they are finished.' },
    { value: 'closed', label: 'Closed', match: isClosedOrder, empty: 'No closed orders', hint: 'Finished and cancelled orders are kept here.' },
];

// The API says which steps are allowed next, this only names them.
const STEP_LABELS = {
    processing: 'Accept order',
    shipped: 'Mark as shipped',
    delivered: 'Mark as delivered',
    confirmed: 'Confirm rental',
    active: 'Mark as picked up',
    completed: 'Mark as returned',
};

function OrderCard({ order, busy, disabled, error, onStep, onCancel }) {
    const { customer, items, next_statuses: steps } = order;
    const rental = isRental(order);

    return (
        <Panel className={styles.card}>
            <div className={styles.header}>
                <div>
                    <h2>Order #{order.order_id}</h2>
                    <p>{orderTypeLabel(order)}, {formatDate(order.created_at)}</p>
                </div>
                <StatusBadge status={order.status} />
            </div>

            <ul className={styles.lines}>
                {items.map(({ id, name, quantity, price }) => (
                    <li key={id}>
                        <span>{name}{!rental && ` × ${quantity}`}</span>
                        <span>{rental ? formatDays(order.rental_days) : formatPrice(price)}</span>
                    </li>
                ))}
                <li className={styles.total}><span>Total</span><span>{formatPrice(order.total)}</span></li>
            </ul>

            <dl className={styles.details}>
                <div>
                    <dt>Farmer</dt>
                    <dd>{customer.name}</dd>
                    <dd>
                        {customer.phone_number && <a className={styles.contact} href={`tel:${customer.phone_number}`}>{customer.phone_number}</a>}
                        <a className={styles.contact} href={`mailto:${customer.email}`}>{customer.email}</a>
                    </dd>
                </div>
                <div>
                    <dt>{rental ? 'Pickup address' : 'Shipping address'}</dt>
                    <dd>{formatAddress(order.address)}</dd>
                </div>
            </dl>

            {error && <Notice tone="danger">{error}</Notice>}

            {steps.length > 0 && (
                <div className={styles.actions}>
                    {steps.map((status) =>
                        status === 'cancelled' ? (
                            <Button key={status} size="sm" variant="secondary" disabled={disabled} onClick={() => onCancel(order)}>
                                {isNewOrder(order) ? 'Decline' : 'Cancel order'}
                            </Button>
                        ) : (
                            <Button key={status} size="sm" loading={busy} disabled={disabled} onClick={() => onStep(order, status)}>{STEP_LABELS[status]}</Button>
                        )
                    )}
                </div>
            )}
        </Panel>
    );
}

/** Orders placed for the seller's own products, shared by dealers and engineers. */
function SellerOrders({ seller: { orders, loading, error, reload, updateStatus } }) {
    const [group, setGroup] = useState('new');
    const [saving, setSaving] = useState(null); // id of the order being saved
    const [success, setSuccess] = useState('');
    const [failed, setFailed] = useState({ id: null, message: '' }); // shown on the order's card
    const [cancelling, setCancelling] = useState(null);
    const [cancelError, setCancelError] = useState('');

    // Orders arrive while the dashboard is open, so refresh on every visit.
    useEffect(() => {
        reload();
    }, [reload]);

    const { match, empty, hint } = GROUPS.find(({ value }) => value === group);
    const visible = orders.filter(match);

    const save = async (order, status) => {
        setSaving(order.order_id);
        const message = await updateStatus(order.order_id, status);
        setSaving(null);
        return message;
    };

    const clearMessages = () => {
        setSuccess('');
        setFailed({ id: null, message: '' });
    };

    const handleStep = async (order, status) => {
        clearMessages();
        const message = await save(order, status);

        if (message) setFailed({ id: order.order_id, message });
        else setSuccess(`Order #${order.order_id} was updated.`);
    };

    const openCancel = (order) => {
        clearMessages();
        setCancelError('');
        setCancelling(order);
    };

    const handleCancel = async () => {
        const message = await save(cancelling, 'cancelled');

        if (message) {
            setCancelError(message);
        } else {
            setSuccess(`Order #${cancelling.order_id} was cancelled.`);
            setCancelling(null);
        }
    };

    const cancelLabel = cancelling && isNewOrder(cancelling) ? 'Decline order' : 'Cancel order';

    return (
        <>
            <PageHeader title="Orders" description="What farmers bought or rented from you.">
                <Button variant="secondary" icon={RefreshCw} onClick={reload}>Refresh</Button>
            </PageHeader>

            <Segmented
                label="Order status"
                options={GROUPS.map((item) => ({ value: item.value, label: `${item.label} (${orders.filter(item.match).length})` }))}
                value={group}
                onChange={setGroup}
            />

            {success && <Notice tone="success">{success}</Notice>}
            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>}
            {loading && <Skeleton count={3} label="Loading your orders" />}

            {!loading && !error && visible.length === 0 && (
                <Panel><EmptyState icon={ClipboardList} title={empty}>{hint}</EmptyState></Panel>
            )}

            {visible.length > 0 && (
                <ul className={styles.list}>
                    {visible.map((order) => (
                        <li key={order.order_id}>
                            <OrderCard
                                order={order}
                                busy={saving === order.order_id}
                                disabled={saving !== null}
                                error={failed.id === order.order_id && failed.message}
                                onStep={handleStep}
                                onCancel={openCancel}
                            />
                        </li>
                    ))}
                </ul>
            )}

            {cancelling && (
                <ConfirmDialog
                    title={`${cancelLabel} #${cancelling.order_id}?`}
                    message="The farmer will see it as cancelled. This cannot be undone."
                    confirmLabel={cancelLabel}
                    cancelLabel="Keep order"
                    busy={saving !== null}
                    error={cancelError}
                    onConfirm={handleCancel}
                    onCancel={() => setCancelling(null)}
                />
            )}
        </>
    );
}

/** Dashboard reminder; renders nothing when no order is waiting. */
export function NewOrdersNotice({ count, to }) {
    if (count === 0) return null;

    return (
        <Notice tone="warning" action={<Button to={to} size="sm">View orders</Button>}>
            {count === 1 ? '1 new order is waiting for your answer.' : `${count} new orders are waiting for your answer.`}
        </Notice>
    );
}

export default SellerOrders;
