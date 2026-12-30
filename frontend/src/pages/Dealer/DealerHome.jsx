import React from 'react';
import { CircleCheck, Package, ShoppingBasket, Tractor, Wrench } from 'lucide-react';

import { Button, Columns, EmptyState, Notice, PageHeader, Panel, RowList, Skeleton, StatGrid, StatusBadge } from '../../components/ui';
import { NewOrdersNotice } from '../../components/commerce/SellerOrders';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/format';
import { RENT_STATUSES, isRentalProduct } from '../../utils/products';

const rentStatus = (product) => product.rental_product?.rent_product_status;

function DealerHome({ listings: { products, loading, error, reload }, newOrders }) {
    const { user } = useAuth();

    const rentals = products.filter(isRentalProduct);
    const countByStatus = (status) => rentals.filter((product) => rentStatus(product) === status).length;
    const show = (value) => (loading ? '…' : value);

    return (
        <>
            <PageHeader title={`Welcome back, ${user?.name}`} />
            <NewOrdersNotice count={newOrders} to="/dealer/orders" />

            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>}

            <StatGrid
                items={[
                    { label: 'Total listings', value: show(products.length), icon: Package },
                    { label: 'For sale', value: show(products.length - rentals.length), icon: ShoppingBasket },
                    { label: 'Ready to rent', value: show(countByStatus('available')), note: `of ${rentals.length} rental listings`, icon: CircleCheck },
                    { label: 'In maintenance', value: show(countByStatus('maintenance')), icon: Wrench },
                ]}
            />

            <Columns>
                <Panel title="Your listings" action={<Button to="/dealer/products" variant="secondary" size="sm">Manage products</Button>}>
                    {loading && <Skeleton label="Loading your listings" />}
                    {!loading && products.length === 0 && (
                        <EmptyState icon={Package} title="No products yet">List a product to get started.</EmptyState>
                    )}
                    <RowList
                        items={products.slice(0, 5).map((product) => {
                            const rental = isRentalProduct(product);

                            return {
                                key: product.product_id,
                                icon: rental ? Tractor : ShoppingBasket,
                                title: product.name,
                                meta: rental
                                    ? `For rent, ${formatPrice(product.rental_product?.daily_base_rate)} / day`
                                    : `For sale, ${formatPrice(product.purchased_product?.price)}`,
                                aside: rental && <StatusBadge status={rentStatus(product)} />,
                            };
                        })}
                    />
                </Panel>

                <Panel title="Equipment status">
                    <RowList
                        items={RENT_STATUSES.map((status) => ({
                            key: status,
                            title: <StatusBadge status={status} />,
                            aside: show(countByStatus(status)),
                        }))}
                    />
                </Panel>
            </Columns>
        </>
    );
}

export default DealerHome;
