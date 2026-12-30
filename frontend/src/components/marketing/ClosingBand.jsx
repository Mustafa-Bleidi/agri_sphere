import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import AuthActions from '../auth/AuthActions';
import { Button } from '../ui';
import PartnerFao from '../../assets/partner_logo3.png';
import PartnerSyria from '../../assets/partner_logo2.png';
import PartnerUndp from '../../assets/partner_logo1.png';
import styles from './ClosingBand.module.css';

const PARTNERS = [
    { name: 'UNDP', image: PartnerUndp },
    { name: 'Syrian government', image: PartnerSyria },
    { name: 'FAO', image: PartnerFao },
];

export function SignUpBand({ role = 'farmer', title = 'Ready to transform your farm?' }) {
    const { isAuthenticated } = useAuth();
    const { openRegister } = useAuthModal();
    const [email, setEmail] = useState('');

    const handleSubmit = (event) => {
        event.preventDefault();
        openRegister(role, email);
    };

    return (
        <section className={styles.band}>
            <div className={`container ${styles.inner}`}>
                <div>
                    <h2>{title}</h2>
                    <p>Join thousands of farmers who have already improved their operations with our platform.</p>
                </div>

                {isAuthenticated ? (
                    <div><AuthActions onDark size="lg" /></div>
                ) : (
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <label htmlFor="signup-email" className="visually-hidden">Email</label>
                        <input
                            id="signup-email"
                            type="email"
                            autoComplete="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                        <Button type="submit" variant="accent" size="lg">Get started</Button>
                    </form>
                )}
            </div>
        </section>
    );
}

export function Partners() {
    return (
        <section className={styles.partners}>
            <div className={`container ${styles.partnersInner}`}>
                <h2>Our partners</h2>
                <ul>
                    {PARTNERS.map(({ name, image }) => <li key={name}><img src={image} alt={name} loading="lazy" /></li>)}
                </ul>
            </div>
        </section>
    );
}
