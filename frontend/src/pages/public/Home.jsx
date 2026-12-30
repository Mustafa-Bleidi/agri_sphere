import React from 'react';
import { Link } from 'react-router';

import EngineerImage from '../../assets/images/engineer-call.webp';
import EquipmentImage from '../../assets/images/equipment-yard.webp';
import GreenhouseImage from '../../assets/images/greenhouse.webp';
import HeroImage from '../../assets/images/hero.webp';
import FaqList from '../../components/marketing/FaqList';
import FeatureGrid from '../../components/marketing/FeatureGrid';
import ForecastCard from '../../components/marketing/ForecastCard';
import MediaRow from '../../components/marketing/MediaRow';
import { PhotoHero } from '../../components/marketing/PhotoHero';
import Section from '../../components/marketing/Section';
import Steps from '../../components/marketing/Steps';
import { Partners, SignUpBand } from '../../components/marketing/ClosingBand';
import { Button } from '../../components/ui';
import { homeQuestions } from '../../data/faq';
import { crops, homeBenefits, homeSteps } from '../../data/marketing';
import styles from './Home.module.css';

const SERVICES = [
    {
        image: GreenhouseImage,
        alt: 'Farmer checking plants in a greenhouse with a phone',
        title: 'Smart alerts and plant health checks',
        figure: '10,000+ farmers',
        text: 'Whether you are in the greenhouse or the field, we send precise alerts such as "The best time to irrigate wheat is tomorrow at 9 AM" or "Heavy rain expected within 48 hours, postpone planting."',
        to: '/farmer',
        action: 'See tools for farmers',
    },
    {
        image: EngineerImage,
        alt: 'Agricultural engineer on a video call at a desk',
        title: 'One dashboard for consultations and inventory',
        figure: '500+ agricultural engineers',
        text: 'Receive farmer requests and prioritize them, with pest emergencies ahead of regular inquiries. Monitor seed and fertilizer stock and get alerts when it runs low.',
        to: '/engineer',
        action: 'See tools for engineers',
    },
    {
        image: EquipmentImage,
        alt: 'Tractors and harvesters lined up at an equipment yard',
        title: 'Rent out your equipment',
        figure: '3,000+ equipment requests daily',
        text: 'View tractor and equipment requests near you and choose the best time to work based on weather and soil. Receive maintenance alerts and see your ratings from farmers.',
        to: '/equipment',
        action: 'See tools for dealers',
    },
];

function Home() {
    return (
        <>
            <PhotoHero
                image={HeroImage}
                title="Be part of the future of agriculture"
                description="Farm with smart tools, real-time insights and expert support at every step."
            />

            <Section tone="raised">
                <div className={styles.about}>
                    <div className={styles.aboutText}>
                        <h2>One platform for farmers, engineers and dealers</h2>
                        <p>
                            AgriSphere connects farmers, agricultural engineers and equipment dealers through
                            intelligent technology. You get real-time insights, expert consultations and smart
                            resource management for better yields and sustainable practices.
                        </p>
                        <p>
                            Founded by agricultural experts and technology innovators, we understand the challenges
                            of modern farming. Our mission is to give every farmer the tools and knowledge to thrive.
                        </p>
                    </div>
                    <ForecastCard />
                </div>
            </Section>

            <Section>
                {SERVICES.map(({ image, alt, title, figure, text, to, action }, index) => (
                    <MediaRow key={to} image={image} alt={alt} flip={index % 2 === 0}>
                        <h2 className={styles.serviceTitle}>{title}</h2>
                        <p className={styles.serviceFigure}>{figure}</p>
                        <p className={styles.serviceText}>{text}</p>
                        <Button to={to} variant="secondary">{action}</Button>
                    </MediaRow>
                ))}
            </Section>

            <Steps
                tone="raised"
                description="Four simple steps to the future of agriculture management."
                steps={homeSteps}
            />

            <Section
                title="Why choose AgriSphere"
                description="What makes AgriSphere the preferred choice for modern farmers and agricultural professionals."
            >
                <FeatureGrid items={homeBenefits} />
            </Section>

            <Section
                tone="raised"
                title="Smart farming for every crop"
                description="Monitoring and advice tailored to what you grow. We support more than 50 crop varieties, including these."
            >
                <ul className={styles.crops}>
                    {crops.map(({ name, type, growth, water, features }) => (
                        <li key={name} className={styles.crop}>
                            <h3>{name} <span>{type}</span></h3>
                            <dl>
                                <div><dt>Growth time</dt><dd>{growth}</dd></div>
                                <div><dt>Water need</dt><dd>{water}</dd></div>
                            </dl>
                            <p>{features}</p>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section
                title="Frequently asked questions"
                description={<>Something else on your mind? <Link to="/contact" className={styles.textLink}>Contact our support team</Link>.</>}
            >
                <FaqList questions={homeQuestions} />
                <Button to="/fqa" variant="secondary" className={styles.allQuestions}>See all questions</Button>
            </Section>

            <SignUpBand />
            <Partners />
        </>
    );
}

export default Home;
