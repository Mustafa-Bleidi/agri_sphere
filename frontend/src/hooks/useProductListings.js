import { useCallback, useEffect, useState } from 'react';
import { getBrands, getCategories } from '../api/catalog';
import { deleteProductPhoto, saveProductPhoto } from '../api/products';
import { getErrorMessage } from '../utils/errors';

/** Everything a seller dashboard needs: the listings, the catalog, and saving. */
export default function useProductListings(api) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [photoError, setPhotoError] = useState('');
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);

    const reload = useCallback(
        () =>
            api
                .list()
                .then((data) => {
                    setProducts(data);
                    setError('');
                })
                .catch(() => setError('Could not load your listings. Please try again.'))
                .finally(() => setLoading(false)),
        [api]
    );

    useEffect(() => {
        reload();
        getCategories().then(setCategories).catch(() => setCategories([]));
        getBrands().then(setBrands).catch(() => setBrands([]));
    }, [reload]);

    /**
     * Resolves to an error message, or '' when saved.
     * photo: undefined keeps the current one, null removes it, a File replaces it.
     */
    const save = async (product, payload, photo) => {
        setPhotoError('');
        let id = product?.product_id;

        try {
            if (id) await api.update(id, payload);
            else id = (await api.create(payload)).product.product_id;
        } catch (err) {
            return getErrorMessage(err, 'Could not save this product. Check the fields and try again.');
        }

        // The product is saved by now. Reporting a photo problem as a failed save
        // would invite a second try, and that would create the product twice.
        try {
            if (photo) await saveProductPhoto(id, photo);
            if (photo === null) await Promise.all(product.product_images.map((image) => deleteProductPhoto(image.product_image_id)));
        } catch {
            setPhotoError(`"${payload.name}" was saved, but its photo was not updated. Edit the product to try again.`);
        }

        await reload();
        return '';
    };

    const remove = async (id) => {
        try {
            await api.remove(id);
            setProducts((prev) => prev.filter((product) => product.product_id !== id));
            return '';
        } catch (err) {
            return getErrorMessage(err, 'Could not delete this product. Please try again.');
        }
    };

    return { products, loading, error, photoError, categories, brands, reload, save, remove };
}
