import React from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { House, Package, Star } from 'lucide-react';

import { dealerProductApi } from '../../api/products';
import ListingsManager from '../../components/commerce/ListingsManager';
import FeedbackPage from '../../components/feedback/FeedbackPage';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { dealerReviews } from '../../data/demo';
import useProductListings from '../../hooks/useProductListings';
import DealerHome from './DealerHome';

const NAV_LINKS = [
    { to: '/dealer/home', label: 'Home', icon: House },
    { to: '/dealer/products', label: 'Products', icon: Package },
    { to: '/dealer/feedback', label: 'Feedback', icon: Star },
];

function DealerDashboard() {
    const listings = useProductListings(dealerProductApi);

    return (
        <DashboardLayout role="Dealer" links={NAV_LINKS}>
            <Routes>
                <Route path="home" element={<DealerHome listings={listings} />} />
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
                <Route path="feedback" element={<FeedbackPage description="What farmers say about your equipment." reviews={dealerReviews} />} />
                <Route path="*" element={<Navigate to="/dealer/home" replace />} />
            </Routes>
        </DashboardLayout>
    );
}

export default DealerDashboard;
