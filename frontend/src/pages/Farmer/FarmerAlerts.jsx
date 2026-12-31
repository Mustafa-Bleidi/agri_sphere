import React from 'react';
import { generateSmartAlerts } from '../../api/alerts';
import AlertsPage from '../../components/alerts/AlertsPage';

function FarmerAlerts() {
    return (
        <AlertsPage
            description="Weather and irrigation advice for your farm, such as the best time to irrigate or a warning before heavy rain."
            askCity
            checkLabel="Check the forecast"
            nothingFound="Nothing to report for the next two days."
            emptyHint="Enter your city above to get your first alerts."
            onCheck={generateSmartAlerts}
        />
    );
}

export default FarmerAlerts;
