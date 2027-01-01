import React, { useState } from 'react';
import { Pencil } from 'lucide-react';

import { updateOrder } from '../../api/admin';
import { Button, Field, FieldGrid, IconButton, Modal, ModalActions, Notice, RowTitle, StatusBadge } from '../../components/ui';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, formatPrice, humanize } from '../../utils/format';
import { isRental, orderStatus, orderTotal, orderTypeLabel } from '../../utils/orders';
import ListPage from './ListPage';
import styles from './Admin.module.css';

const PURCHASE_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const RENTAL_STATUSES = ['quote', 'confirmed', 'active', 'completed', 'cancelled', 'no_show'];
const PAYMENT_STATUSES = ['pending', 'completed', 'failed', 'refunded'];

const toOptions = (values) => values.map((value) => <option key={value} value={value}>{humanize(value)}</option>);
const customerName = (order) => [order.first_name, order.last_name].filter(Boolean).join(' ') || order.username;

function OrderModal({ order, onSaved, onClose }) {
    const rental = isRental(order);
    const [status, setStatus] = useState(orderStatus(order));
    const [payment, setPayment] = useState(order.payment_status);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');

        const common = { order_type: order.order_type, payment_method: order.payment_method, payment_status: payment };

        try {
            await updateOrder(
                order.order_id,
                rental
                    ? { ...common, rental_status: status, pickup_status: order.pickup_status, dropoff_status: order.dropoff_status }
                    : { ...common, order_status: status }
            );
            onSaved();
        } catch (err) {
            setError(getErrorMessage(err, 'Could not update this order. Please try again.'));
            setSaving(false);
        }
    };

    return (
        <Modal title={`Order #${order.order_id}`} description={`${orderTypeLabel(order)} by ${customerName(order)}`} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}
                <Notice>Sellers normally update their own orders. Changes here apply to every item in the order.</Notice>
                <FieldGrid>
                    <Field label="Order status" as="select" value={status} onChange={(event) => setStatus(event.target.value)}>{toOptions(rental ? RENTAL_STATUSES : PURCHASE_STATUSES)}</Field>
                    <Field label="Payment status" as="select" value={payment} onChange={(event) => setPayment(event.target.value)}>{toOptions(PAYMENT_STATUSES)}</Field>
                </FieldGrid>
                <ModalActions>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" loading={saving}>Save order</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}

function AdminOrders({ source }) {
    const [editing, setEditing] = useState(null);
    const [notice, setNotice] = useState(null);
    const statuses = [...new Set([...PURCHASE_STATUSES, ...RENTAL_STATUSES])];

    return (
        <ListPage
            title="Orders"
            description="All purchases and rentals."
            source={source}
            notice={notice}
            searchHint="Order number, name or email"
            searchText={(order) => `#${order.order_id} ${customerName(order)} ${order.email}`}
            filter={{
                label: 'Status',
                options: statuses.map((value) => ({ value, label: humanize(value) })),
                match: (order, status) => orderStatus(order) === status,
            }}
            rowKey="order_id"
            columns={[
                { label: 'Order', render: (order) => <RowTitle title={`Order #${order.order_id}`} meta={customerName(order)} /> },
                { label: 'Type', render: orderTypeLabel },
                { label: 'Date', render: (order) => formatDate(order.created_at) },
                { label: 'Total', render: (order) => formatPrice(orderTotal(order)) },
                { label: 'Status', render: (order) => <StatusBadge status={orderStatus(order)} /> },
                { label: 'Payment', render: (order) => <StatusBadge status={order.payment_status} /> },
            ]}
            actions={(order) => <IconButton icon={Pencil} size={18} label={`Edit order #${order.order_id}`} onClick={() => setEditing(order)} />}
        >
            {editing && (
                <OrderModal
                    order={editing}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        setNotice({ tone: 'success', text: `Order #${editing.order_id} was updated.` });
                        source.reload();
                    }}
                />
            )}
        </ListPage>
    );
}

export default AdminOrders;
