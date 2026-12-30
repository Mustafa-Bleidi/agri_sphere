import { Bug, MessageSquare, Video } from 'lucide-react';

export const CONSULTATION_TYPES = {
    text: { label: 'Text', icon: MessageSquare, tone: 'info' },
    video: { label: 'Video call', icon: Video, tone: 'brand' },
    pest: { label: 'Pest report', icon: Bug, tone: 'danger' },
};
