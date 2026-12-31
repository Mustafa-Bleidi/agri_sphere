import React, { useState } from 'react';
import { humanize } from '../../utils/format';
import { FUEL_TYPES, RENT_STATUSES, TRANSMISSIONS, toFormValues, toPayload } from '../../utils/products';
import { Button, Field, FieldGrid, Modal, ModalActions, Notice } from '../ui';
import PhotoField from './PhotoField';
import styles from './Checkout.module.css';

const toOptions = (values) => values.map((value) => <option key={value} value={value}>{humanize(value)}</option>);

/**
 * Create or edit a listing. `allowRental` adds the sale/rent choice.
 * `onSave(payload, photo)` resolves to an error message, or '' on success.
 */
function ProductFormModal({ product, categories, brands, allowRental = false, onSave, onClose }) {
    const [form, setForm] = useState(() => toFormValues(product));
    const [photo, setPhoto] = useState(undefined);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const bind = (field) => ({
        value: form[field],
        onChange: (event) => setForm((prev) => ({ ...prev, [field]: event.target.value })),
    });
    const money = { type: 'number', min: '0', step: '0.01', inputMode: 'decimal' };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');

        const message = await onSave(toPayload(form), photo);

        if (message) {
            setError(message);
            setSaving(false);
        } else {
            onClose();
        }
    };

    const isRental = form.product_type === 'rental_product';

    return (
        <Modal
            size="lg"
            title={product ? 'Edit product' : 'Add product'}
            dismissible={false}
            onClose={onClose}
            footer={
                <ModalActions>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" form="product-form" loading={saving}>Save product</Button>
                </ModalActions>
            }
        >
            <form id="product-form" className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}

                {allowRental && (
                    <Field label="Listing type" as="select" disabled={Boolean(product)} {...bind('product_type')}>
                        <option value="purchased_product">For sale</option>
                        <option value="rental_product">For rent</option>
                    </Field>
                )}

                <FieldGrid>
                    <Field label="Product name" required {...bind('name')} />
                    <Field label="SKU" hint="A unique code for this product" required {...bind('sku')} />
                    <Field label="Category" as="select" required {...bind('category_id')}>
                        <option value="">Select a category</option>
                        {categories.map(({ category_id: id, name }) => <option key={id} value={id}>{name}</option>)}
                    </Field>
                    <Field label="Brand (optional)" as="select" {...bind('brand_id')}>
                        <option value="">No brand</option>
                        {brands.map(({ brand_id: id, name }) => <option key={id} value={id}>{name}</option>)}
                    </Field>

                    {isRental ? (
                        <>
                            <Field label="Hourly rate (SYP)" required {...money} {...bind('hourly_rate')} />
                            <Field label="Daily rate (SYP)" required {...money} {...bind('daily_base_rate')} />
                            <Field label="Weekly rate (SYP)" required {...money} {...bind('weekly_base_rate')} />
                            <Field label="Monthly rate (SYP)" required {...money} {...bind('monthly_base_rate')} />
                            <Field label="Transmission" as="select" {...bind('transmission')}>{toOptions(TRANSMISSIONS)}</Field>
                            <Field label="Fuel type" as="select" {...bind('fuel_type')}>{toOptions(FUEL_TYPES)}</Field>
                            <Field label="Status" as="select" {...bind('rent_product_status')}>{toOptions(RENT_STATUSES)}</Field>
                        </>
                    ) : (
                        <>
                            <Field label="Price (SYP)" required {...money} {...bind('price')} />
                            <Field label="Compare-at price (optional)" {...money} {...bind('compare_price')} />
                            <Field label="Stock quantity" hint="Leave empty if you do not track stock" type="number" min="0" step="1" inputMode="numeric" {...bind('stock_quantity')} />
                        </>
                    )}
                </FieldGrid>

                <PhotoField currentUrl={product?.image_url} value={photo} onChange={setPhoto} />

                <Field label="Short description (optional)" {...bind('short_description')} />
                <Field label="Description (optional)" as="textarea" rows={3} {...bind('description')} />
            </form>
        </Modal>
    );
}

export default ProductFormModal;
