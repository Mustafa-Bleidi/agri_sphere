import apiClient from './client';

const data = (res) => res.data?.data;

export const getCalls = () => apiClient.get('/calls').then((res) => data(res) ?? []);

// `time` is a Date, or null to start now.
export const scheduleCall = (consultationId, time) =>
    apiClient.post(`/consultations/${consultationId}/calls`, { scheduled_at: time?.toISOString() ?? null }).then(data);
export const rescheduleCall = (id, time) => apiClient.post(`/calls/${id}/reschedule`, { scheduled_at: time.toISOString() }).then(data);
export const completeCall = (id) => apiClient.post(`/calls/${id}/complete`).then(data);
export const cancelCall = (id) => apiClient.post(`/calls/${id}/cancel`).then(data);
