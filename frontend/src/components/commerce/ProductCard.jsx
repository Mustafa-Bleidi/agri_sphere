import React from 'react';
import { ImageOff } from 'lucide-react';
import styles from './ProductCard.module.css';

function ProductImage({ product }) {
    if (!product.image_url) {
        return <div className={styles.placeholder}><ImageOff size={28} aria-hidden="true" /><span>No photo</span></div>;
    }

    return <img src={product.image_url} alt="" loading="lazy" className={styles.image} />;
}

export function ProductGrid({ children }) {
    return <ul className={styles.grid}>{children}</ul>;
}

/** Shop and rental card. `status` is an optional badge, `action` the button. */
function ProductCard({ product, category, price, priceUnit, status, action }) {
    return (
        <li className={styles.card}>
            <ProductImage product={product} />
            <div className={styles.body}>
                <p className={styles.category}>{category ?? 'Uncategorized'}</p>
                <h2 className={styles.name}>{product.name}</h2>
                {product.short_description && <p className={styles.description}>{product.short_description}</p>}
                <div className={styles.footer}>
                    <p className={styles.priceRow}>
                        <span><strong>{price}</strong>{priceUnit && <span className={styles.unit}> {priceUnit}</span>}</span>
                        {status}
                    </p>
                    {action}
                </div>
            </div>
        </li>
    );
}

export default ProductCard;
