import apiClient from './client';

const data = (res) => res.data?.data;

export const getConsultations = () => apiClient.get('/consultations').then((res) => data(res) ?? []);
export const acceptConsultation = (id) => apiClient.post(`/consultations/${id}/accept`).then(data);
export const closeConsultation = (id) => apiClient.post(`/consultations/${id}/close`).then(data);
export const getMessages = (id) => apiClient.get(`/consultations/${id}/messages`).then((res) => data(res) ?? []);
export const sendMessage = (id, body) => apiClient.post(`/consultations/${id}/messages`, { body }).then(data);

export function askEngineer({ type, topic, content, photo }) {
    const formData = new FormData();
    formData.append('type', type);
    formData.append('topic', topic);
    formData.append('content', content);
    if (photo) formData.append('image', photo);

    return apiClient.post('/consultations', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(data);
}
