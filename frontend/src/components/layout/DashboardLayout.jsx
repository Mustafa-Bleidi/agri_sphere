import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { LogOut, Menu, ShoppingCart } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { Button, IconButton } from '../ui';
import Drawer from './Drawer';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import styles from './DashboardLayout.module.css';

const TAB_COUNT = 4;

const NavItem = ({ link: { to, label, icon: Icon, count }, className, onClick }) => (
    <li>
        <NavLink to={to} className={className} onClick={onClick}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
            {count > 0 && <span className={styles.count}><span className="visually-hidden">New: </span>{count}</span>}
        </NavLink>
    </li>
);

/**
 * Shell for the three role dashboards. A fixed sidebar on wide screens; on
 * phones and tablets a thumb-reachable tab bar, with the rest in a drawer.
 *
 * links: [{ to, label, short, icon, count }]. The first four become tabs.
 */
function DashboardLayout({ role, links, cartCount = 0, onCartClick, children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const account = (
        <div className={styles.account}>
            <p className={styles.userName}>{user?.name}</p>
            <p className={styles.userRole}>{role} account</p>
            <Button variant="secondary" size="sm" icon={LogOut} block onClick={handleLogout}>Log out</Button>
        </div>
    );

    const navigation = (onClick) => (
        <nav aria-label="Dashboard">
            <ul className={styles.navList}>
                {links.map((link) => <NavItem key={link.to} link={link} className={styles.navLink} onClick={onClick} />)}
            </ul>
        </nav>
    );

    return (
        <div className={styles.shell}>
            <a href="#main" className="skip-link">Skip to content</a>

            <aside className={styles.sidebar}>
                {navigation()}
                {account}
            </aside>

            <header className={styles.topbar}>
                <Link to="/" aria-label="AgriSphere home"><Logo /></Link>
                <div className={styles.topbarActions}>
                    <ThemeToggle />
                    {onCartClick && (
                        <IconButton
                            icon={ShoppingCart}
                            label={`Open cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
                            badge={cartCount}
                            onClick={onCartClick}
                        />
                    )}
                </div>
            </header>

            <main id="main" tabIndex={-1} className={styles.main}>{children}</main>

            <nav className={styles.tabs} aria-label="Dashboard shortcuts">
                <ul>
                    {links.slice(0, TAB_COUNT).map((link) => (
                        <NavItem key={link.to} link={{ ...link, label: link.short ?? link.label }} className={styles.tab} />
                    ))}
                    <li>
                        <button type="button" className={styles.tab} aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
                            <Menu size={20} aria-hidden="true" />
                            <span>Menu</span>
                        </button>
                    </li>
                </ul>
            </nav>

            {menuOpen && (
                <Drawer label="Dashboard menu" onClose={closeMenu}>
                    {navigation(closeMenu)}
                    {account}
                </Drawer>
            )}
        </div>
    );
}

export default DashboardLayout;
