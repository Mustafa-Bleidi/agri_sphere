import apiClient from './client';

// Shared by engineers and dealers: the API returns the signed-in seller's orders.
export function getSellerOrders() {
    return apiClient.get('/get-seller-orders').then((res) => res.data?.data ?? []);
}

export function updateSellerOrder(id, status) {
    return apiClient.post(`/update-seller-order/${id}`, { status }).then((res) => res.data?.data);
}
