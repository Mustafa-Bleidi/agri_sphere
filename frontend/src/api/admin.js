import apiClient from './client';

const list = (path) => apiClient.get(path).then((res) => res.data?.data ?? []);

export const getUsers = () => list('/users');
export const deleteUser = (id) => apiClient.delete(`/users/${id}`);
export const setUserSuspended = (id, suspended) => apiClient.post(`/users/${id}/suspend`, { suspended });

/** The API expects the whole user, so send the current details along. */
export const setUserRole = ({ user_id: id, username, email, first_name, last_name, phone_number }, role) =>
    apiClient.put(`/users/${id}`, { username, email, first_name, last_name, phone_number, roles: [role] });

export const getAllOrders = () => list('/orders');
export const updateOrder = (id, payload) => apiClient.put(`/orders/${id}`, payload);

export const getAllProducts = () => list('/products');
export const deleteProduct = (id) => apiClient.delete(`/products/${id}`);

/** Categories and brands work the same way. */
function createCatalogApi(path) {
    return {
        list: () => list(path),
        save: (id, payload) => (id ? apiClient.put(`${path}/${id}`, payload) : apiClient.post(path, payload)),
        remove: (id) => apiClient.delete(`${path}/${id}`),
    };
}

export const categoryApi = createCatalogApi('/categories');
export const brandApi = createCatalogApi('/brands');
