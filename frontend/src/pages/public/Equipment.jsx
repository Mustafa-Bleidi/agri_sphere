import React from 'react';

import RowsImage from '../../assets/images/field-rows.webp';
import HarvestImage from '../../assets/images/harvest-aerial.webp';
import TractorImage from '../../assets/images/tractor.webp';
import FeatureGrid from '../../components/marketing/FeatureGrid';
import MediaRow from '../../components/marketing/MediaRow';
import { SplitHero } from '../../components/marketing/PhotoHero';
import Section from '../../components/marketing/Section';
import Steps from '../../components/marketing/Steps';
import { Partners, SignUpBand } from '../../components/marketing/ClosingBand';
import { dealerFeatures, dealerSteps } from '../../data/marketing';

function Equipment() {
    return (
        <>
            <SplitHero
                role="dealer"
                title="Empower your dealership"
                description="Connect with farmers, increase equipment rentals, streamline maintenance and grow your business."
                media={<img src={TractorImage} alt="Green tractor in a harvested wheat field" />}
            />

            <Section
                title="Powerful features for dealers"
                description="Everything you need to run your agricultural equipment business efficiently and profitably."
            >
                <MediaRow image={HarvestImage} alt="Harvester working a field, seen from above">
                    <FeatureGrid items={dealerFeatures[0]} />
                </MediaRow>
                <MediaRow image={RowsImage} alt="Dense rows of green trees seen from above" flip>
                    <FeatureGrid items={dealerFeatures[1]} />
                </MediaRow>
            </Section>

            <Steps tone="raised" steps={dealerSteps} />
            <SignUpBand role="dealer" title="Ready to reach more farmers?" />
            <Partners />
        </>
    );
}

export default Equipment;
