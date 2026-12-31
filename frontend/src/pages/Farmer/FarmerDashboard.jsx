import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import { Bell, ClipboardList, House, MessageSquare, ShoppingCart, Stethoscope, User } from 'lucide-react';

import { getCategories } from '../../api/catalog';
import { getPurchasedProducts, getRentalProducts } from '../../api/marketplace';
import { getOrders, savePurchasedOrder, saveRentalOrder } from '../../api/orders';
import CartModal from '../../components/commerce/CartModal';
import ConsultationsPage from '../../components/consultations/ConsultationsPage';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import useCart from '../../hooks/useCart';
import useConsultations from '../../hooks/useConsultations';
import { getErrorMessage } from '../../utils/errors';
import { buildPurchasePayload, buildRentalPayload } from '../../utils/orders';

import FarmerAlerts from './FarmerAlerts';
import FarmerDiagnosis from './FarmerDiagnosis';
import FarmerHome from './FarmerHome';
import FarmerMarketplace from './FarmerMarketplace';
import FarmerOrderDetail from './FarmerOrderDetail';
import FarmerOrders from './FarmerOrders';
import FarmerProfile from './FarmerProfile';

const CONSULTATIONS_PATH = '/farmer/consultations';

const NAV_LINKS = [
    { to: '/farmer/home', label: 'Home', icon: House },
    { to: '/farmer/marketplace', label: 'Marketplace', short: 'Market', icon: ShoppingCart },
    { to: '/farmer/diagnosis', label: 'Plant doctor', short: 'Doctor', icon: Stethoscope },
    { to: CONSULTATIONS_PATH, label: 'Consultations', short: 'Experts', icon: MessageSquare },
    { to: '/farmer/alerts', label: 'Smart alerts', short: 'Alerts', icon: Bell },
    { to: '/farmer/orders', label: 'My orders', icon: ClipboardList },
    { to: '/farmer/profile', label: 'Profile', icon: User },
];

function FarmerDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const cart = useCart();
    const consultations = useConsultations();
    const links = NAV_LINKS.map((link) => (link.to === CONSULTATIONS_PATH ? { ...link, count: consultations.unreadCount } : link));

    const [catalog, setCatalog] = useState({ purchased: [], rental: [], loading: true, error: '' });
    const [categories, setCategories] = useState([]);
    const [orders, setOrders] = useState({ list: [], loading: true, error: '' });

    const [cartOpen, setCartOpen] = useState(false);
    const [checkout, setCheckout] = useState({ saving: false, error: '' });

    const loadCatalog = useCallback(
        () =>
            Promise.all([getPurchasedProducts(), getRentalProducts()])
                .then(([purchased, rental]) => setCatalog({ purchased, rental, loading: false, error: '' }))
                .catch(() => setCatalog((prev) => ({ ...prev, loading: false, error: 'Could not load the marketplace. Please try again.' }))),
        []
    );

    const loadOrders = useCallback(
        () =>
            getOrders()
                .then((list) => setOrders({ list, loading: false, error: '' }))
                .catch(() => setOrders((prev) => ({ ...prev, loading: false, error: 'Could not load your orders. Please try again.' }))),
        []
    );

    useEffect(() => {
        loadCatalog();
        loadOrders();
        getCategories().then(setCategories).catch(() => setCategories([]));
    }, [loadCatalog, loadOrders]);

    const handleAddToCart = (product) => {
        cart.add(product);
        setCheckout({ saving: false, error: '' });
        setCartOpen(true);
    };

    const handleCheckout = async (address) => {
        setCheckout({ saving: true, error: '' });

        try {
            await savePurchasedOrder(buildPurchasePayload(cart.items, address));
            cart.clear();
            setCartOpen(false);
            setCheckout({ saving: false, error: '' });
            loadOrders();
            loadCatalog(); // the order took from the stock
            navigate('/farmer/orders');
        } catch (err) {
            setCheckout({ saving: false, error: getErrorMessage(err, 'Could not place your order. Please try again.') });
        }
    };

    const submitRental = async (product, request) => {
        await saveRentalOrder(buildRentalPayload(product, request));
        loadOrders();
    };

    return (
        <DashboardLayout role="Farmer" links={links} cartCount={cart.count} onCartClick={() => setCartOpen(true)}>
            <Routes>
                <Route path="home" element={<FarmerHome userName={user?.name} orders={orders} cartCount={cart.count} />} />
                <Route
                    path="marketplace"
                    element={
                        <FarmerMarketplace
                            catalog={catalog}
                            categories={categories}
                            onRetry={loadCatalog}
                            onAddToCart={handleAddToCart}
                            onRent={submitRental}
                        />
                    }
                />
                <Route path="orders" element={<FarmerOrders orders={orders} onRetry={loadOrders} />} />
                <Route path="orders/:id" element={<FarmerOrderDetail />} />
                <Route path="diagnosis" element={<FarmerDiagnosis />} />
                <Route path="consultations" element={<ConsultationsPage asFarmer source={consultations} />} />
                <Route path="alerts" element={<FarmerAlerts />} />
                <Route path="profile" element={<FarmerProfile />} />
                <Route path="*" element={<Navigate to="/farmer/home" replace />} />
            </Routes>

            {cartOpen && (
                <CartModal
                    items={cart.items}
                    saving={checkout.saving}
                    error={checkout.error}
                    onUpdateQuantity={cart.setQuantity}
                    onRemove={cart.remove}
                    onCheckout={handleCheckout}
                    onClose={() => setCartOpen(false)}
                />
            )}
        </DashboardLayout>
    );
}

export default FarmerDashboard;
