export const TRANSMISSIONS = ['automatic', 'manual', 'cvt', 'electric'];
export const FUEL_TYPES = ['diesel', 'gasoline', 'electric', 'hybrid', 'plug-in_hybrid'];
export const RENT_STATUSES = ['available', 'rented', 'maintenance', 'cleaning', 'out_of_service'];

export const LOW_STOCK = 20;

export const isRentalProduct = (product) => product.product_type === 'rental_product';

/** Stock is nullable in the database: null means "not tracked", not zero. */
export const isOutOfStock = (product) => product.stock_quantity != null && Number(product.stock_quantity) <= 0;

export const isLowStock = (product) =>
    !isRentalProduct(product) && product.stock_quantity != null && Number(product.stock_quantity) < LOW_STOCK;

export const toCategoryNames = (categories) =>
    Object.fromEntries(categories.map((category) => [category.category_id, category.name]));

export function toFormValues(product) {
    const sale = product?.purchased_product;
    const rental = product?.rental_product;

    return {
        name: product?.name ?? '',
        sku: product?.sku ?? '',
        category_id: product?.category_id ?? '',
        brand_id: product?.brand_id ?? '',
        product_type: product?.product_type ?? 'purchased_product',
        short_description: product?.short_description ?? '',
        description: product?.description ?? '',
        stock_quantity: product?.stock_quantity ?? '',
        price: sale?.price ?? '',
        compare_price: sale?.compare_price ?? '',
        hourly_rate: rental?.hourly_rate ?? '',
        daily_base_rate: rental?.daily_base_rate ?? '',
        weekly_base_rate: rental?.weekly_base_rate ?? '',
        monthly_base_rate: rental?.monthly_base_rate ?? '',
        transmission: rental?.transmission ?? TRANSMISSIONS[0],
        fuel_type: rental?.fuel_type ?? FUEL_TYPES[0],
        rent_product_status: rental?.rent_product_status ?? RENT_STATUSES[0],
    };
}

export function toPayload(form) {
    const base = {
        category_id: Number(form.category_id),
        brand_id: form.brand_id ? Number(form.brand_id) : null,
        product_type: form.product_type,
        name: form.name,
        sku: form.sku,
        description: form.description,
        short_description: form.short_description,
    };

    if (form.product_type === 'rental_product') {
        return {
            ...base,
            hourly_rate: Number(form.hourly_rate),
            daily_base_rate: Number(form.daily_base_rate),
            weekly_base_rate: Number(form.weekly_base_rate),
            monthly_base_rate: Number(form.monthly_base_rate),
            transmission: form.transmission,
            fuel_type: form.fuel_type,
            rent_product_status: form.rent_product_status,
        };
    }

    return {
        ...base,
        price: Number(form.price),
        compare_price: form.compare_price ? Number(form.compare_price) : null,
        stock_quantity: form.stock_quantity === '' ? null : Number(form.stock_quantity),
        is_active: true,
    };
}
