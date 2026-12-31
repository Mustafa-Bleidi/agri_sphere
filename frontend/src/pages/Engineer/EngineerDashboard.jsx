import React, { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Bell, ClipboardList, House, MessageSquare, Star, Store, Video } from 'lucide-react';

import { engineerProductApi } from '../../api/products';
import SellerAlerts from '../../components/alerts/SellerAlerts';
import ListingsManager from '../../components/commerce/ListingsManager';
import SellerOrders from '../../components/commerce/SellerOrders';
import ConsultationsPage from '../../components/consultations/ConsultationsPage';
import FeedbackPage from '../../components/feedback/FeedbackPage';
import DashboardLayout from '../../components/layout/DashboardLayout';
import * as demo from '../../data/demo';
import useConsultations from '../../hooks/useConsultations';
import useProductListings from '../../hooks/useProductListings';
import useSellerOrders from '../../hooks/useSellerOrders';
import useSellerReviews from '../../hooks/useSellerReviews';
import EngineerHome from './EngineerHome';
import EngineerVideoCalls from './EngineerVideoCalls';

const REVIEW_TYPES = [
    { value: 'consultation', label: 'Consultations' },
    { value: 'product', label: 'Products' },
];

function EngineerDashboard() {
    const listings = useProductListings(engineerProductApi);
    const orders = useSellerOrders(listings.reload);
    const consultations = useConsultations();
    const feedback = useSellerReviews();

    // Sample data until there is a video service.
    const [upcomingCalls, setUpcomingCalls] = useState(demo.upcomingCalls);
    const rescheduleCall = (id, date) =>
        setUpcomingCalls((prev) => prev.map((call) => (call.id === id ? { ...call, date } : call)));

    const links = [
        { to: '/engineer/home', label: 'Home', icon: House },
        { to: '/engineer/orders', label: 'Orders', icon: ClipboardList, count: orders.newCount },
        { to: '/engineer/consultations', label: 'Consultations', short: 'Consults', icon: MessageSquare, count: consultations.pending.length + consultations.unreadCount },
        { to: '/engineer/marketplace', label: 'My store', short: 'Store', icon: Store },
        { to: '/engineer/video-call', label: 'Video calls', icon: Video },
        { to: '/engineer/alerts', label: 'Smart alerts', icon: Bell },
        { to: '/engineer/feedback', label: 'Feedback', icon: Star },
    ];

    return (
        <DashboardLayout role="Engineer" links={links}>
            <Routes>
                <Route path="home" element={<EngineerHome consultations={consultations} reviews={feedback.reviews} listings={listings} newOrders={orders.newCount} />} />
                <Route path="orders" element={<SellerOrders seller={orders} />} />
                <Route path="consultations" element={<ConsultationsPage source={consultations} />} />
                <Route
                    path="marketplace"
                    element={<ListingsManager title="My store" description="Manage the supplies you sell to farmers." listings={listings} />}
                />
                <Route
                    path="video-call"
                    element={<EngineerVideoCalls upcomingCalls={upcomingCalls} completedCalls={demo.completedCalls} onReschedule={rescheduleCall} />}
                />
                <Route path="alerts" element={<SellerAlerts />} />
                <Route path="feedback" element={<FeedbackPage description="What farmers say about your work." feedback={feedback} filters={REVIEW_TYPES} />} />
                <Route path="*" element={<Navigate to="/engineer/home" replace />} />
            </Routes>
        </DashboardLayout>
    );
}

export default EngineerDashboard;
