import React from 'react';
import { Link } from 'react-router';

import { appLinks, contactInfo, legalLinks, publicLinks, socialLinks } from '../../data/site';
import Logo from './Logo';
import styles from './Footer.module.css';

const FooterColumn = ({ title, children }) => (
    <div>
        <h2 className={styles.heading}>{title}</h2>
        <ul className={styles.links}>{children}</ul>
    </div>
);

function Footer() {
    const legal = legalLinks.filter((link) => link.to);
    const apps = appLinks.filter((link) => link.href);

    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.top}`}>
                <div className={styles.about}>
                    <Link to="/" aria-label="AgriSphere home"><Logo /></Link>
                    <p>Empowering farmers with smart technology for sustainable agriculture.</p>
                    <ul className={styles.socials}>
                        {socialLinks.map(({ label, href, icon: Icon }) => (
                            <li key={label}>
                                <a href={href} target="_blank" rel="noreferrer" aria-label={label}><Icon size={18} /></a>
                            </li>
                        ))}
                    </ul>
                </div>

                <FooterColumn title="Explore">
                    {publicLinks.map(({ label, to }) => <li key={to}><Link to={to}>{label}</Link></li>)}
                </FooterColumn>

                <FooterColumn title="Get in touch">
                    <li><a href={`tel:${contactInfo.phone}`}>{contactInfo.phoneLabel}</a></li>
                    <li><a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a></li>
                </FooterColumn>

                {legal.length > 0 && (
                    <FooterColumn title="Legal">
                        {legal.map(({ label, to }) => <li key={label}><Link to={to}>{label}</Link></li>)}
                    </FooterColumn>
                )}

                {apps.length > 0 && (
                    <FooterColumn title="Get the app">
                        {apps.map(({ label, href }) => <li key={label}><a href={href}>{label}</a></li>)}
                    </FooterColumn>
                )}
            </div>

            <p className={`container ${styles.copyright}`}>© {new Date().getFullYear()} AgriSphere. All rights reserved.</p>
        </footer>
    );
}

export default Footer;
