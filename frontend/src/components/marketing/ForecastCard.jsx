import React from 'react';
import { Cloud, CloudSun, Droplets, MoonStar, Sprout, Sun, Wind } from 'lucide-react';
import styles from './ForecastCard.module.css';

const HOURS = [
    { time: '09:00', icon: Sun, temperature: 20 },
    { time: '12:00', icon: Sun, temperature: 24 },
    { time: '15:00', icon: CloudSun, temperature: 23 },
    { time: '18:00', icon: Cloud, temperature: 19 },
    { time: '21:00', icon: MoonStar, temperature: 16 },
];

const ADVICE = [
    { icon: Droplets, title: 'Irrigation', text: 'Best time to water: tomorrow at 9 AM' },
    { icon: Sprout, title: 'Planting', text: 'Soil and weather are ready for wheat' },
    { icon: Wind, title: 'Wind', text: 'Calm until evening, safe for spraying' },
];

/** Illustrates what a farmer sees. The figures are samples and say so. */
function ForecastCard() {
    return (
        <figure className={styles.card}>
            <div className={styles.now}>
                <div>
                    <p className={styles.place}>Damascus</p>
                    <p className={styles.condition}>Partly cloudy</p>
                </div>
                <p className={styles.temperature}>24°</p>
            </div>

            <ul className={styles.hours}>
                {HOURS.map(({ time, icon: Icon, temperature }) => (
                    <li key={time}>
                        <span>{time}</span>
                        <Icon size={22} aria-hidden="true" />
                        <b>{temperature}°</b>
                    </li>
                ))}
            </ul>

            <ul className={styles.advice}>
                {ADVICE.map(({ icon: Icon, title, text }) => (
                    <li key={title}>
                        <Icon size={20} aria-hidden="true" />
                        <span><b>{title}</b>{text}</span>
                    </li>
                ))}
            </ul>

            <figcaption>Sample forecast</figcaption>
        </figure>
    );
}

export default ForecastCard;
