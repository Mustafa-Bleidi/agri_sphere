import React, { useState } from 'react';
import { PackageSearch, ShoppingBasket, ShoppingCart, Tractor } from 'lucide-react';

import ProductCard, { ProductGrid } from '../../components/commerce/ProductCard';
import RentalRequestModal from '../../components/commerce/RentalRequestModal';
import { Badge, Button, EmptyState, Field, FieldGrid, Notice, PageHeader, Segmented, Skeleton, StatusBadge } from '../../components/ui';
import { getErrorMessage } from '../../utils/errors';
import { formatPrice } from '../../utils/format';
import { isOutOfStock, toCategoryNames } from '../../utils/products';

const TABS = [
    { value: 'shop', label: 'Shop', icon: ShoppingBasket },
    { value: 'rent', label: 'Equipment rental', icon: Tractor },
];

function FarmerMarketplace({ catalog, categories, onRetry, onAddToCart, onRent }) {
    const [tab, setTab] = useState('shop');
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [renting, setRenting] = useState(null);
    const [rental, setRental] = useState({ saving: false, error: '', success: '' });

    const categoryNames = toCategoryNames(categories);
    const term = search.trim().toLowerCase();
    const products = (tab === 'shop' ? catalog.purchased : catalog.rental).filter(
        (product) =>
            (category === 'all' || String(product.category_id) === category) &&
            (product.name ?? '').toLowerCase().includes(term)
    );

    const openRental = (product) => {
        setRental({ saving: false, error: '', success: '' });
        setRenting(product);
    };

    const handleRentalSubmit = async (request) => {
        setRental({ saving: true, error: '', success: '' });

        try {
            await onRent(renting, request);
            setRenting(null);
            setRental({ saving: false, error: '', success: `Your request to rent ${renting.name} was sent.` });
        } catch (err) {
            setRental({ saving: false, error: getErrorMessage(err, 'Could not send the rental request. Please try again.'), success: '' });
        }
    };

    const renderProduct = (product) => {
        const shared = { product, category: categoryNames[product.category_id] };

        if (tab === 'rent') {
            return (
                <ProductCard
                    key={product.product_id}
                    {...shared}
                    price={formatPrice(product.daily_base_rate)}
                    priceUnit="/ day"
                    status={<StatusBadge status={product.rent_product_status} />}
                    action={<Button size="sm" disabled={product.rent_product_status !== 'available'} onClick={() => openRental(product)}>Rent</Button>}
                />
            );
        }

        const soldOut = isOutOfStock(product);

        return (
            <ProductCard
                key={product.product_id}
                {...shared}
                price={formatPrice(product.price)}
                status={soldOut && <Badge tone="danger">Out of stock</Badge>}
                action={<Button size="sm" icon={ShoppingCart} disabled={soldOut} onClick={() => onAddToCart(product)}>Add to cart</Button>}
            />
        );
    };

    return (
        <>
            <PageHeader title="Marketplace" description="Buy supplies or rent equipment from engineers and dealers.">
                <Segmented label="Marketplace section" options={TABS} value={tab} onChange={setTab} />
            </PageHeader>

            <FieldGrid>
                <Field label="Search" type="search" placeholder="Product name" value={search} onChange={(event) => setSearch(event.target.value)} />
                <Field label="Category" as="select" value={category} onChange={(event) => setCategory(event.target.value)}>
                    <option value="all">All categories</option>
                    {categories.map(({ category_id: id, name }) => <option key={id} value={String(id)}>{name}</option>)}
                </Field>
            </FieldGrid>

            {rental.success && (
                <Notice tone="success" action={<Button to="/farmer/orders" variant="secondary" size="sm">View my orders</Button>}>{rental.success}</Notice>
            )}
            {catalog.error && (
                <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>}>{catalog.error}</Notice>
            )}

            {catalog.loading && <Skeleton variant="card" count={6} label="Loading the marketplace" />}

            {!catalog.loading && !catalog.error && products.length === 0 && (
                <EmptyState icon={PackageSearch} title={tab === 'shop' ? 'No products found' : 'No equipment found'}>
                    Try another category or search term.
                </EmptyState>
            )}

            {!catalog.loading && products.length > 0 && <ProductGrid>{products.map(renderProduct)}</ProductGrid>}

            {renting && (
                <RentalRequestModal
                    product={renting}
                    saving={rental.saving}
                    error={rental.error}
                    onSubmit={handleRentalSubmit}
                    onClose={() => setRenting(null)}
                />
            )}
        </>
    );
}

export default FarmerMarketplace;
