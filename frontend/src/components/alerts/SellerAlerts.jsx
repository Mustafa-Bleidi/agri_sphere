import React from 'react';
import { generateInventoryAlerts } from '../../api/alerts';
import AlertsPage from './AlertsPage';

/** Stock alerts, shared by engineers and dealers. */
function SellerAlerts() {
    return (
        <AlertsPage
            description="A heads-up when products you sell run low or out of stock."
            checkLabel="Check my stock"
            nothingFound="All products with a tracked stock are well stocked."
            emptyHint="Check your stock above to see what needs restocking."
            onCheck={() => generateInventoryAlerts()}
        />
    );
}

export default SellerAlerts;
