import React, { useState } from 'react';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { formatPrice } from '../../utils/format';
import { isLowStock, isRentalProduct, toCategoryNames } from '../../utils/products';
import { Badge, Button, ConfirmDialog, DataTable, EmptyState, IconButton, Notice, PageHeader, Panel, RowTitle, Skeleton, StatusBadge } from '../ui';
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

/** Seller's product management page, shared by dealers and engineers. */
function ListingsManager({ title, description, listings, allowRental = false }) {
    const { products, loading, error, photoError, categories, brands, reload, save, remove } = listings;
    // null: closed, {}: new product, { product }: editing
    const [editor, setEditor] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteState, setDeleteState] = useState({ busy: false, error: '' });

    const categoryNames = toCategoryNames(categories);

    const columns = [
        {
            label: 'Product',
            render: (product) => <RowTitle title={product.name} meta={categoryNames[product.category_id] ?? 'Uncategorized'} image={product.image_url} />,
        },
        allowRental && { label: 'Type', render: (product) => (isRentalProduct(product) ? 'For rent' : 'For sale') },
        { label: 'Price', render: (product) => <Price product={product} /> },
        { label: 'Stock', render: (product) => <Stock product={product} /> },
        { label: 'Status', render: (product) => <Status product={product} /> },
    ].filter(Boolean);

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
                <Panel>
                    <EmptyState icon={Package} title="No products yet" action={addButton}>
                        Add your first product so farmers can find it in the marketplace.
                    </EmptyState>
                </Panel>
            )}

            {!loading && products.length > 0 && (
                <DataTable
                    columns={columns}
                    rows={products}
                    rowKey="product_id"
                    actions={(product) => (
                        <>
                            <IconButton icon={Pencil} size={18} label={`Edit ${product.name}`} onClick={() => setEditor({ product })} />
                            <IconButton icon={Trash2} size={18} tone="critical" label={`Delete ${product.name}`} onClick={() => askDelete(product)} />
                        </>
                    )}
                />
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
