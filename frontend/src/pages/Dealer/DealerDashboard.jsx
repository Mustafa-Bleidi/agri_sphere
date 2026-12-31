import React from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Bell, ClipboardList, House, Package, Star } from 'lucide-react';

import { dealerProductApi } from '../../api/products';
import ListingsManager from '../../components/commerce/ListingsManager';
import SellerAlerts from '../../components/alerts/SellerAlerts';
import SellerOrders from '../../components/commerce/SellerOrders';
import FeedbackPage from '../../components/feedback/FeedbackPage';
import DashboardLayout from '../../components/layout/DashboardLayout';
import useProductListings from '../../hooks/useProductListings';
import useSellerOrders from '../../hooks/useSellerOrders';
import useSellerReviews from '../../hooks/useSellerReviews';
import DealerHome from './DealerHome';

const ORDERS_PATH = '/dealer/orders';

const NAV_LINKS = [
    { to: '/dealer/home', label: 'Home', icon: House },
    { to: ORDERS_PATH, label: 'Orders', icon: ClipboardList },
    { to: '/dealer/products', label: 'Products', icon: Package },
    { to: '/dealer/alerts', label: 'Smart alerts', short: 'Alerts', icon: Bell },
    { to: '/dealer/feedback', label: 'Feedback', icon: Star },
];

function DealerDashboard() {
    const listings = useProductListings(dealerProductApi);
    const orders = useSellerOrders(listings.reload);
    const feedback = useSellerReviews();
    const links = NAV_LINKS.map((link) => (link.to === ORDERS_PATH ? { ...link, count: orders.newCount } : link));

    return (
        <DashboardLayout role="Dealer" links={links}>
            <Routes>
                <Route path="home" element={<DealerHome listings={listings} newOrders={orders.newCount} />} />
                <Route path="alerts" element={<SellerAlerts />} />
                <Route path="orders" element={<SellerOrders seller={orders} />} />
                <Route
                    path="products"
                    element={
                        <ListingsManager
                            title="Products and equipment"
                            description="Manage what you sell or rent out to farmers."
                            listings={listings}
                            allowRental
                        />
                    }
                />
                <Route path="feedback" element={<FeedbackPage description="What farmers say about your equipment." feedback={feedback} />} />
                <Route path="*" element={<Navigate to="/dealer/home" replace />} />
            </Routes>
        </DashboardLayout>
    );
}

export default DealerDashboard;
