import React, { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Bell, ClipboardList, House, MessageSquare, Star, Store, Video } from 'lucide-react';

import { engineerProductApi } from '../../api/products';
import ChatModal from '../../components/chat/ChatModal';
import ListingsManager from '../../components/commerce/ListingsManager';
import SellerAlerts from '../../components/alerts/SellerAlerts';
import SellerOrders from '../../components/commerce/SellerOrders';
import FeedbackPage from '../../components/feedback/FeedbackPage';
import DashboardLayout from '../../components/layout/DashboardLayout';
import * as demo from '../../data/demo';
import useProductListings from '../../hooks/useProductListings';
import useSellerOrders from '../../hooks/useSellerOrders';
import EngineerConsultations from './EngineerConsultations';
import EngineerHome from './EngineerHome';
import EngineerVideoCalls from './EngineerVideoCalls';

const ORDERS_PATH = '/engineer/orders';

const NAV_LINKS = [
    { to: '/engineer/home', label: 'Home', icon: House },
    { to: ORDERS_PATH, label: 'Orders', icon: ClipboardList },
    { to: '/engineer/consultations', label: 'Consultations', short: 'Consults', icon: MessageSquare },
    { to: '/engineer/marketplace', label: 'My store', short: 'Store', icon: Store },
    { to: '/engineer/video-call', label: 'Video calls', short: 'Calls', icon: Video },
    { to: '/engineer/alerts', label: 'Smart alerts', short: 'Alerts', icon: Bell },
    { to: '/engineer/feedback', label: 'Feedback', icon: Star },
];

const REVIEW_TYPES = [
    { value: 'consultation', label: 'Consultations' },
    { value: 'product', label: 'Products' },
    { value: 'pest', label: 'Pest control' },
];

const timeNow = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function EngineerDashboard() {
    const listings = useProductListings(engineerProductApi);
    const orders = useSellerOrders(listings.reload);
    const links = NAV_LINKS.map((link) => (link.to === ORDERS_PATH ? { ...link, count: orders.newCount } : link));

    // Sample data until the backend has consultation, call and chat endpoints.
    const [consultations, setConsultations] = useState(demo.consultations);
    const [upcomingCalls, setUpcomingCalls] = useState(demo.upcomingCalls);
    const [chats, setChats] = useState({}); // { [farmer]: messages }
    const [activeChat, setActiveChat] = useState(null);

    const removeConsultation = (id) => setConsultations((prev) => prev.filter((item) => item.id !== id));

    // An accepted video request becomes a call; anything else opens for chat.
    const acceptConsultation = (consultation) => {
        if (consultation.type === 'video') {
            const { farmer, topic } = consultation;
            setUpcomingCalls((prev) => [...prev, { id: Date.now(), farmer, topic, date: 'Today at 2:00 PM', duration: '30 min' }]);
            removeConsultation(consultation.id);
        } else {
            setConsultations((prev) => prev.map((item) => (item.id === consultation.id ? { ...item, status: 'scheduled' } : item)));
        }
    };

    const openChat = ({ farmer, content }) => {
        setChats((prev) => ({ [farmer]: [{ id: 1, text: content, sender: 'farmer', time: '9:30 AM' }], ...prev }));
        setActiveChat(farmer);
    };

    const sendMessage = (text) => {
        setChats((prev) => ({
            ...prev,
            [activeChat]: [...prev[activeChat], { id: Date.now(), text, sender: 'expert', time: timeNow() }],
        }));
    };

    const rescheduleCall = (id, date) =>
        setUpcomingCalls((prev) => prev.map((call) => (call.id === id ? { ...call, date } : call)));

    return (
        <DashboardLayout role="Engineer" links={links}>
            <Routes>
                <Route
                    path="home"
                    element={
                        <EngineerHome consultations={consultations} upcomingCalls={upcomingCalls} reviews={demo.engineerReviews} listings={listings} newOrders={orders.newCount} />
                    }
                />
                <Route path="alerts" element={<SellerAlerts />} />
                <Route path="orders" element={<SellerOrders seller={orders} />} />
                <Route
                    path="consultations"
                    element={
                        <EngineerConsultations
                            consultations={consultations}
                            onAccept={acceptConsultation}
                            onDecline={({ id }) => removeConsultation(id)}
                            onOpenChat={openChat}
                        />
                    }
                />
                <Route
                    path="marketplace"
                    element={<ListingsManager title="My store" description="Manage the supplies you sell to farmers." listings={listings} />}
                />
                <Route
                    path="video-call"
                    element={<EngineerVideoCalls upcomingCalls={upcomingCalls} completedCalls={demo.completedCalls} onReschedule={rescheduleCall} />}
                />
                <Route
                    path="feedback"
                    element={<FeedbackPage description="What farmers say about your work." reviews={demo.engineerReviews} filters={REVIEW_TYPES} />}
                />
                <Route path="*" element={<Navigate to="/engineer/home" replace />} />
            </Routes>

            {activeChat && (
                <ChatModal
                    chats={chats}
                    active={activeChat}
                    onSelect={setActiveChat}
                    onSend={sendMessage}
                    onClose={() => setActiveChat(null)}
                />
            )}
        </DashboardLayout>
    );
}

export default EngineerDashboard;
