import React, { useCallback, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Menu } from 'lucide-react';

import { publicLinks } from '../../data/site';
import AuthActions from '../auth/AuthActions';
import { IconButton } from '../ui';
import Drawer from './Drawer';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import styles from './Header.module.css';

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    const links = publicLinks.map(({ label, to }) => (
        <li key={to}>
            <NavLink to={to} end className={styles.link} onClick={closeMenu}>{label}</NavLink>
        </li>
    ));

    return (
        <header className={styles.header}>
            <div className={`container ${styles.bar}`}>
                <Link to="/" aria-label="AgriSphere home"><Logo /></Link>

                <nav className={styles.nav} aria-label="Main">
                    <ul>{links}</ul>
                </nav>

                <div className={styles.actions}>
                    <ThemeToggle />
                    <div className={styles.auth}><AuthActions size="sm" /></div>
                    <IconButton
                        icon={Menu}
                        label="Open menu"
                        aria-haspopup="dialog"
                        className={styles.menuButton}
                        onClick={() => setMenuOpen(true)}
                    />
                </div>
            </div>

            {menuOpen && (
                <Drawer label="Main menu" onClose={closeMenu}>
                    <nav className={styles.drawerNav} aria-label="Main"><ul>{links}</ul></nav>
                    <div className={styles.drawerAuth}><AuthActions block onAction={closeMenu} /></div>
                </Drawer>
            )}
        </header>
    );
}

export default Header;
