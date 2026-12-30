import React, { useState } from 'react';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { EMPTY_ADDRESS } from '../../utils/address';
import { formatPrice } from '../../utils/format';
import { Button, EmptyState, FormSection, IconButton, Modal, Notice } from '../ui';
import AddressFields from './AddressFields';
import styles from './Checkout.module.css';

function CartModal({ items, onClose, onUpdateQuantity, onRemove, onCheckout, saving, error }) {
    const [address, setAddress] = useState(EMPTY_ADDRESS);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    if (items.length === 0) {
        return (
            <Modal title="Your cart" onClose={onClose}>
                <EmptyState
                    icon={ShoppingCart}
                    title="Your cart is empty"
                    action={<Button to="/farmer/marketplace" onClick={onClose}>Browse the marketplace</Button>}
                >
                    Add seeds, fertilizers and supplies to order them together.
                </EmptyState>
            </Modal>
        );
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        onCheckout(address);
    };

    return (
        <Modal
            title="Your cart"
            dismissible={false}
            onClose={onClose}
            footer={
                <div className={styles.summary}>
                    <p className={styles.total}><span>Total, cash on delivery</span><strong>{formatPrice(subtotal)}</strong></p>
                    <Button type="submit" form="checkout-form" block loading={saving}>Place order</Button>
                </div>
            }
        >
            <ul className={styles.items}>
                {items.map(({ product_id: id, name, price, quantity, maxQuantity }) => (
                    <li key={id} className={styles.item}>
                        <div className={styles.itemInfo}>
                            <p className={styles.itemName}>{name}</p>
                            <p className={styles.itemPrice}>{formatPrice(price)}</p>
                        </div>
                        <div className={styles.quantity}>
                            <IconButton icon={Minus} size={16} label={`Decrease quantity of ${name}`} disabled={quantity <= 1} onClick={() => onUpdateQuantity(id, quantity - 1)} />
                            <span aria-live="polite">{quantity}</span>
                            <IconButton icon={Plus} size={16} label={`Increase quantity of ${name}`} disabled={quantity >= maxQuantity} onClick={() => onUpdateQuantity(id, quantity + 1)} />
                        </div>
                        <IconButton icon={Trash2} size={18} tone="critical" label={`Remove ${name}`} onClick={() => onRemove(id)} />
                    </li>
                ))}
            </ul>

            <form id="checkout-form" className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}
                <FormSection title="Shipping address">
                    <AddressFields value={address} onChange={setAddress} />
                </FormSection>
            </form>
        </Modal>
    );
}

export default CartModal;
