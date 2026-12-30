import React from 'react';
import LogoImage from '../../assets/Logo.png';
import styles from './Logo.module.css';

function Logo() {
    return (
        <span className={styles.logo}>
            <span className={styles.mark}><img src={LogoImage} alt="" /></span>
            AgriSphere
        </span>
    );
}

export default Logo;
