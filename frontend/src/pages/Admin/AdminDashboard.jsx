import React from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { ClipboardList, House, Package, Tags, Users } from 'lucide-react';

import { getAllOrders, getAllProducts, getUsers } from '../../api/admin';
import DashboardLayout from '../../components/layout/DashboardLayout';
import useList from '../../hooks/useList';
import AdminCatalog from './AdminCatalog';
import AdminHome from './AdminHome';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';
import AdminUsers from './AdminUsers';

const NAV_LINKS = [
    { to: '/admin/home', label: 'Home', icon: House },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/catalog', label: 'Categories and brands', icon: Tags },
];

function AdminDashboard() {
    const users = useList(getUsers);
    const orders = useList(getAllOrders);
    const products = useList(getAllProducts);

    return (
        <DashboardLayout role="Admin" links={NAV_LINKS}>
            <Routes>
                <Route path="home" element={<AdminHome users={users} orders={orders} products={products} />} />
                <Route path="users" element={<AdminUsers source={users} />} />
                <Route path="orders" element={<AdminOrders source={orders} />} />
                <Route path="products" element={<AdminProducts source={products} />} />
                <Route path="catalog" element={<AdminCatalog />} />
                <Route path="*" element={<Navigate to="/admin/home" replace />} />
            </Routes>
        </DashboardLayout>
    );
}

export default AdminDashboard;
