import { useCallback, useEffect, useState } from 'react';
import { getBrands, getCategories } from '../api/catalog';
import { getErrorMessage } from '../utils/errors';

/** Everything a seller dashboard needs: the listings, the catalog, and saving. */
export default function useProductListings(api) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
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

    /** Resolves to an error message, or '' when saved. */
    const save = async (id, payload) => {
        try {
            await (id ? api.update(id, payload) : api.create(payload));
            await reload();
            return '';
        } catch (err) {
            return getErrorMessage(err, 'Could not save this product. Check the fields and try again.');
        }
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

    return { products, loading, error, categories, brands, reload, save, remove };
}
