// Sample records for screens whose backend endpoints do not exist yet.
// Every page that shows these says so. Replace with API calls when ready.
export const dealerReviews = [
    { id: 1, farmer: 'Ahmed Ali', subject: 'Tractor #1', date: '2 hours ago', rating: 4 },
    { id: 2, farmer: 'Mohammed Hassan', subject: 'Harvester #2', date: '1 day ago', rating: 5 },
];

export const engineerReviews = [
    { id: 1, farmer: 'Ahmed Hassan', type: 'consultation', rating: 5, date: '2025-12-11' },
    { id: 2, farmer: 'Sara Mohamed', type: 'product', rating: 4, date: '2025-12-10' },
    { id: 3, farmer: 'Omar Hassan', type: 'pest', rating: 4, date: '2025-12-09' },
];

export const consultations = [
    { id: 1, farmer: 'Fatima Al-Rashid', type: 'video', topic: 'Wheat crop disease identification', content: 'My wheat crop has yellow spots on leaves. Need urgent video consultation to identify the disease and get treatment recommendations.', status: 'pending', date: '2025-11-28 10:00' },
    { id: 2, farmer: 'Fatima Al-Rashid', type: 'text', topic: 'Best fertilizer for tomato plants', content: 'Looking for advice on the best organic fertilizer for my tomato plantation. Also need dosage recommendations.', status: 'pending', date: '2025-11-28 14:00' },
    { id: 3, farmer: 'Omar Hassan', type: 'video', topic: 'Irrigation system setup', content: 'Need consultation on setting up a drip irrigation system for my vegetable farm.', status: 'pending', date: '2025-12-28 10:00' },
    { id: 4, farmer: 'Sara Ibrahim', type: 'pest', topic: 'Pest control for cucumber plants', content: 'Found small white insects on my cucumber plants. Need advice on safe pest control methods.', status: 'pending', date: '2025-05-28 14:00' },
];

export const upcomingCalls = [
    { id: 1, farmer: 'Ahmed Khalil', topic: 'Wheat crop disease identification', date: 'Today at 10:00 AM', duration: '30 min' },
];

export const completedCalls = [
    { id: 1, farmer: 'Layla Hassan', topic: 'Pest management strategies', date: 'Yesterday at 9:00 AM', duration: '40 min' },
];
