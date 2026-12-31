import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

import { deleteProduct } from '../../api/admin';
import { ConfirmDialog, IconButton, RowTitle } from '../../components/ui';
import useConfirm from '../../hooks/useConfirm';
import { formatPrice } from '../../utils/format';
import { isRentalProduct } from '../../utils/products';
import ListPage from './ListPage';

const sellerOf = (product) => product.related_products?.[0]?.user?.username ?? 'No seller';

function AdminProducts({ source }) {
    const [notice, setNotice] = useState(null);
    const { ask, dialog } = useConfirm((text) => {
        setNotice({ tone: 'success', text });
        source.reload();
    });

    return (
        <ListPage
            title="Products"
            description="Everything engineers and dealers offer. Sellers edit their own products."
            source={source}
            notice={notice}
            searchHint="Product, SKU or seller"
            searchText={(product) => `${product.name} ${product.sku} ${sellerOf(product)}`}
            filter={{
                label: 'Type',
                options: [{ value: 'purchased_product', label: 'For sale' }, { value: 'rental_product', label: 'For rent' }],
                match: (product, type) => product.product_type === type,
            }}
            rowKey="product_id"
            columns={[
                { label: 'Product', render: (product) => <RowTitle title={product.name} meta={product.sku} image={product.image_url} /> },
                { label: 'Seller', render: sellerOf },
                { label: 'Type', render: (product) => (isRentalProduct(product) ? 'For rent' : 'For sale') },
                {
                    label: 'Price',
                    render: (product) => (isRentalProduct(product) ? `${formatPrice(product.rental_product?.daily_base_rate)} / day` : formatPrice(product.purchased_product?.price)),
                },
                { label: 'Stock', render: (product) => product.stock_quantity ?? '–' },
            ]}
            actions={(product) => (
                <IconButton
                    icon={Trash2}
                    size={18}
                    tone="critical"
                    label={`Delete ${product.name}`}
                    onClick={() =>
                        ask({
                            title: 'Delete product?',
                            message: `"${product.name}" by ${sellerOf(product)} is removed from the marketplace. This cannot be undone.`,
                            confirmLabel: 'Delete product',
                            run: () => deleteProduct(product.product_id),
                            done: `"${product.name}" was deleted.`,
                        })
                    }
                />
            )}
        >
            {dialog && <ConfirmDialog {...dialog} />}
        </ListPage>
    );
}

export default AdminProducts;
