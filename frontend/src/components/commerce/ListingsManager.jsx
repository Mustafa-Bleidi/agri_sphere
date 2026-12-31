import React, { useState } from 'react';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatPrice } from '../../utils/format';
import { isLowStock, isRentalProduct, toCategoryNames } from '../../utils/products';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, Notice, PageHeader, Skeleton, StatusBadge } from '../ui';
import ProductFormModal from './ProductFormModal';
import styles from './ListingsManager.module.css';

const Status = ({ product }) => {
    if (isRentalProduct(product)) return <StatusBadge status={product.rental_product?.rent_product_status} />;
    return product.purchased_product?.is_active ? <Badge tone="success">Active</Badge> : <Badge>Inactive</Badge>;
};

const Price = ({ product }) =>
    isRentalProduct(product)
        ? `${formatPrice(product.rental_product?.daily_base_rate)} / day`
        : formatPrice(product.purchased_product?.price);

const Stock = ({ product }) => {
    if (isRentalProduct(product) || product.stock_quantity == null) return '–';
    return <span className={isLowStock(product) ? styles.low : undefined}>{product.stock_quantity}{isLowStock(product) && ' (low)'}</span>;
};

/**
 * Seller's product management page, shared by dealers and engineers.
 * A table on wide screens; each row becomes a labelled card on phones.
 */
function ListingsManager({ title, description, listings, allowRental = false }) {
    const { products, loading, error, photoError, categories, brands, reload, save, remove } = listings;
    // null: closed, {}: new product, { product }: editing
    const [editor, setEditor] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteState, setDeleteState] = useState({ busy: false, error: '' });

    const categoryNames = toCategoryNames(categories);

    const askDelete = (product) => {
        setDeleteState({ busy: false, error: '' });
        setDeleting(product);
    };

    const confirmDelete = async () => {
        setDeleteState({ busy: true, error: '' });
        const message = await remove(deleting.product_id);

        if (message) setDeleteState({ busy: false, error: message });
        else setDeleting(null);
    };

    const addButton = <Button icon={Plus} onClick={() => setEditor({})}>Add product</Button>;

    return (
        <>
            <PageHeader title={title} description={description}>{addButton}</PageHeader>

            {error && (
                <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>
            )}

            {photoError && <Notice tone="warning">{photoError}</Notice>}

            {loading && <Skeleton count={5} label="Loading your products" />}

            {!loading && !error && products.length === 0 && (
                <div className={styles.frame}>
                    <EmptyState icon={Package} title="No products yet" action={addButton}>
                        Add your first product so farmers can find it in the marketplace.
                    </EmptyState>
                </div>
            )}

            {!loading && products.length > 0 && (
                <div className={styles.frame}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th scope="col">Product</th>
                                {allowRental && <th scope="col">Type</th>}
                                <th scope="col">Price</th>
                                <th scope="col">Stock</th>
                                <th scope="col">Status</th>
                                <th scope="col"><span className="visually-hidden">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.product_id}>
                                    <th scope="row">
                                        <div className={styles.product}>
                                            {product.image_url && <img src={product.image_url} alt="" loading="lazy" className={styles.photo} />}
                                            <div>
                                                <span className={styles.name}>{product.name}</span>
                                                <span className={styles.category}>{categoryNames[product.category_id] ?? 'Uncategorized'}</span>
                                            </div>
                                        </div>
                                    </th>
                                    {allowRental && <td data-label="Type">{isRentalProduct(product) ? 'For rent' : 'For sale'}</td>}
                                    <td data-label="Price" className={styles.price}><Price product={product} /></td>
                                    <td data-label="Stock"><Stock product={product} /></td>
                                    <td data-label="Status"><Status product={product} /></td>
                                    <td className={styles.actions}>
                                        <IconButton icon={Pencil} size={18} label={`Edit ${product.name}`} onClick={() => setEditor({ product })} />
                                        <IconButton icon={Trash2} size={18} tone="critical" label={`Delete ${product.name}`} onClick={() => askDelete(product)} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {editor && (
                <ProductFormModal
                    product={editor.product}
                    categories={categories}
                    brands={brands}
                    allowRental={allowRental}
                    onSave={(payload, photo) => save(editor.product, payload, photo)}
                    onClose={() => setEditor(null)}
                />
            )}

            {deleting && (
                <ConfirmDialog
                    title="Delete product?"
                    message={`"${deleting.name}" will be removed from the marketplace. This cannot be undone.`}
                    confirmLabel="Delete product"
                    busy={deleteState.busy}
                    error={deleteState.error}
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleting(null)}
                />
            )}
        </>
    );
}

export default ListingsManager;
