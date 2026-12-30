import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Footer from './Footer';
import Header from './Header';

function PublicLayout() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <>
            <a href="#main" className="skip-link">Skip to content</a>
            <Header />
            <main id="main" tabIndex={-1}><Outlet /></main>
            <Footer />
        </>
    );
}

export default PublicLayout;
