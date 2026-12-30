import React from 'react';

import FieldImage from '../../assets/images/farmer-field.webp';
import FeatureGrid from '../../components/marketing/FeatureGrid';
import { SplitHero } from '../../components/marketing/PhotoHero';
import Section from '../../components/marketing/Section';
import Steps from '../../components/marketing/Steps';
import { Partners, SignUpBand } from '../../components/marketing/ClosingBand';
import { engineerFeatures, engineerSteps } from '../../data/marketing';

function Engineer() {
    return (
        <>
            <SplitHero
                role="engineer"
                title="Empowering agricultural engineers"
                description="Connect with farmers and agribusinesses, provide personalized consultations and actionable insights, and build your professional network and reputation."
                media={<img src={FieldImage} alt="Agricultural engineer walking through a flowering field at sunrise" />}
            />

            <Section
                title="The core tools for sustainable impact"
                description="Everything you need to apply your expertise, deliver exceptional service and build a successful practice."
            >
                <FeatureGrid items={engineerFeatures} />
            </Section>

            <Steps tone="raised" steps={engineerSteps} />
            <SignUpBand role="engineer" title="Ready to grow your practice?" />
            <Partners />
        </>
    );
}

export default Engineer;
