import React, { useState } from 'react';
import { EMPTY_ADDRESS } from '../../utils/address';
import { formatPrice } from '../../utils/format';
import { Button, Field, FormSection, Modal, Notice } from '../ui';
import AddressFields from './AddressFields';
import styles from './Checkout.module.css';

function RentalRequestModal({ product, onClose, onSubmit, saving, error }) {
    const [address, setAddress] = useState(EMPTY_ADDRESS);
    // Kept as text so the field can be cleared while typing.
    const [days, setDays] = useState('1');

    const dayCount = Math.max(1, Math.floor(Number(days)) || 1);
    const dailyRate = Number(product.daily_base_rate ?? 0);
    const baseAmount = dailyRate * dayCount;

    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit({ address, days: dayCount, baseAmount });
    };

    return (
        <Modal
            title={`Rent ${product.name}`}
            description={`${formatPrice(dailyRate)} per day`}
            dismissible={false}
            onClose={onClose}
            footer={
                <div className={styles.summary}>
                    <p className={styles.total}>
                        <span>{dayCount} {dayCount === 1 ? 'day' : 'days'}, cash on delivery</span>
                        <strong>{formatPrice(baseAmount)}</strong>
                    </p>
                    <Button type="submit" form="rental-form" block loading={saving}>Send rental request</Button>
                </div>
            }
        >
            <form id="rental-form" className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}
                <Field label="Number of days" type="number" min="1" max="365" step="1" inputMode="numeric" value={days} onChange={(event) => setDays(event.target.value)} required />
                <FormSection title="Pickup address">
                    <AddressFields value={address} onChange={setAddress} />
                </FormSection>
            </form>
        </Modal>
    );
}

export default RentalRequestModal;
