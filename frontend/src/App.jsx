import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';

import AuthDialogs from './components/auth/AuthDialogs';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PublicLayout from './components/layout/PublicLayout';
import { AuthProvider } from './context/AuthContext';
import { AuthModalProvider } from './context/AuthModalContext';
import { ThemeProvider } from './context/ThemeContext';
import Home from './pages/public/Home';

// Everything but the landing page is loaded when first visited.
const Contact = lazy(() => import('./pages/public/Contact'));
const Engineer = lazy(() => import('./pages/public/Engineer'));
const Equipment = lazy(() => import('./pages/public/Equipment'));
const Faq = lazy(() => import('./pages/public/Faq'));
const Farmer = lazy(() => import('./pages/public/Farmer'));
const NotFound = lazy(() => import('./pages/public/NotFound'));
const AdminDashboard = lazy(() => import('./pages/Admin/AdminDashboard'));
const DealerDashboard = lazy(() => import('./pages/Dealer/DealerDashboard'));
const EngineerDashboard = lazy(() => import('./pages/Engineer/EngineerDashboard'));
const FarmerDashboard = lazy(() => import('./pages/Farmer/FarmerDashboard'));

const page = (element) => <Suspense fallback={<div className="page-loading" role="status">Loading…</div>}>{element}</Suspense>;
const dashboard = (roles, element) => <ProtectedRoute roles={roles}>{page(element)}</ProtectedRoute>;

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <AuthModalProvider>
                    <BrowserRouter basename={import.meta.env.BASE_URL}>
                        <Routes>
                            <Route element={<PublicLayout />}>
                                <Route path="/" element={<Home />} />
                                <Route path="/fqa" element={page(<Faq />)} />
                                <Route path="/farmer" element={page(<Farmer />)} />
                                <Route path="/engineer" element={page(<Engineer />)} />
                                <Route path="/equipment" element={page(<Equipment />)} />
                                <Route path="/contact" element={page(<Contact />)} />
                                <Route path="*" element={page(<NotFound />)} />
                            </Route>

                            <Route path="/farmer/*" element={dashboard(['farmer'], <FarmerDashboard />)} />
                            <Route path="/engineer/*" element={dashboard(['engineer'], <EngineerDashboard />)} />
                            <Route path="/dealer/*" element={dashboard(['dealer'], <DealerDashboard />)} />
                            <Route path="/admin/*" element={dashboard(['admin', 'superadmin'], <AdminDashboard />)} />
                        </Routes>
                        <AuthDialogs />
                    </BrowserRouter>
                </AuthModalProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
