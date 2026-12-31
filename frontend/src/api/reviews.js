import apiClient from './client';

export const getSellerReviews = () => apiClient.get('/get-seller-reviews').then((res) => res.data?.data ?? []);

// review: { rating, comment }
export const reviewProduct = (productId, review) => apiClient.post(`/products/${productId}/review`, review).then((res) => res.data?.data);
export const reviewConsultation = (id, review) => apiClient.post(`/consultations/${id}/review`, review).then((res) => res.data?.data);
