import React from 'react';

import FeatureGrid from '../../components/marketing/FeatureGrid';
import ForecastCard from '../../components/marketing/ForecastCard';
import { SplitHero } from '../../components/marketing/PhotoHero';
import Section from '../../components/marketing/Section';
import Steps from '../../components/marketing/Steps';
import { Partners, SignUpBand } from '../../components/marketing/ClosingBand';
import { farmerFeatures, farmerResults, farmerSteps } from '../../data/marketing';
import styles from './Farmer.module.css';

function Farmer() {
    return (
        <>
            <SplitHero
                role="farmer"
                title="Make smarter farming decisions"
                description="Weather and irrigation advice, a plant doctor, expert consultations and a marketplace, all in one platform."
                media={<ForecastCard />}
            />

            <Section
                title="Everything you need to succeed"
                description="Tools and services designed specifically for modern farmers."
            >
                <FeatureGrid items={farmerFeatures} />
            </Section>

            <Section
                tone="raised"
                title="Transform your agricultural operations"
                description="Join the thousands of farmers already seeing the benefits of smart farming."
            >
                <ul className={styles.results}>
                    {farmerResults.map(({ value, title, description }) => (
                        <li key={title}>
                            <strong>{value}</strong>
                            <h3>{title}</h3>
                            <p>{description}</p>
                        </li>
                    ))}
                </ul>
            </Section>

            <Steps steps={farmerSteps} />
            <SignUpBand />
            <Partners />
        </>
    );
}

export default Farmer;
