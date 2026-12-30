import {
    Bell, Bug, ChartColumn, CirclePlay, CloudRain, CloudSun, CreditCard, Droplets, Gift,
    MessagesSquare, Radio, ShoppingCart, Sprout, Star, Store, Tractor, UserCog,
} from 'lucide-react';

export const homeSteps = [
    { title: 'Create your profile', description: 'Register as a farmer, engineer or equipment dealer and tell us about your operations and services.' },
    { title: 'Connect and collaborate', description: 'Farmers request consultations, engineers manage appointments and dealers see what equipment is needed.' },
    { title: 'Receive smart alerts', description: 'Get notified about weather, irrigation schedules, equipment requests and inventory levels.' },
    { title: 'Track and improve', description: 'Follow your progress and make data-driven decisions to improve yields and manage resources.' },
];

export const homeBenefits = [
    { icon: CloudSun, title: 'Real-time weather insights', description: 'Accurate forecasts, precipitation alerts and temperature tracking specific to your location.' },
    { icon: Droplets, title: 'Smart resource management', description: 'Optimize water, fertilizer and equipment scheduling with AI-powered recommendations for your crops.' },
    { icon: MessagesSquare, title: 'Expert consultation network', description: 'Certified agricultural engineers for pest management, crop health and farming best practices.' },
    { icon: Tractor, title: 'Equipment marketplace', description: 'Find tractors, harvesters and tools from a network of dealers exactly when you need them.' },
    { icon: ChartColumn, title: 'Crop yield analytics', description: "Track your farm's performance over time, compare seasons and monitor growth patterns." },
    { icon: Store, title: 'Agricultural materials market', description: 'Discover trusted products at competitive prices, or list your own and reach real buyers.' },
];

export const crops = [
    { name: 'Rice', type: 'Cereal', growth: '120–150 days', water: 'High', features: 'Disease tracking, yield prediction, irrigation alerts' },
    { name: 'Wheat', type: 'Cereal', growth: '90–120 days', water: 'Medium', features: 'Growth monitoring, pest detection, market analysis' },
    { name: 'Corn', type: 'Cereal', growth: '60–100 days', water: 'Medium to high', features: 'Disease tracking, yield prediction, irrigation alerts' },
    { name: 'Tomato', type: 'Vegetable', growth: '60–85 days', water: 'Medium', features: 'Disease prevention, nutrient tracking, quality checks' },
    { name: 'Potato', type: 'Vegetable', growth: '70–120 days', water: 'Medium', features: 'Blight detection, storage tips, harvest planning' },
    { name: 'Cotton', type: 'Fiber', growth: '150–180 days', water: 'High', features: 'Pest management, quality grading, price tracking' },
];

export const farmerFeatures = [
    { icon: CloudSun, title: 'Real-time weather', description: 'Hyperlocal forecasts for your exact farm location, updated hour by hour.' },
    { icon: Sprout, title: 'Smart planting schedule', description: 'Recommended planting and harvesting dates based on soil and weather data.' },
    { icon: Gift, title: 'Government support', description: 'Instant notifications about subsidies, grants and agricultural support programs.' },
    { icon: MessagesSquare, title: 'Expert consultations', description: 'Reach certified agricultural engineers through audio or text, on demand.' },
    { icon: Bug, title: 'Pest reporting', description: 'Report pests with photos and text to get identification and treatment advice.' },
    { icon: ShoppingCart, title: 'Equipment ordering', description: 'Browse and order agricultural equipment directly through the platform.' },
    { icon: CirclePlay, title: 'Educational videos', description: 'Short, easy-to-follow videos you can watch at your own pace.' },
    { icon: Droplets, title: 'Irrigation reminders', description: 'Daily watering alerts based on soil moisture and weather predictions.' },
    { icon: UserCog, title: 'Account management', description: 'Edit your profile data securely and keep a full log of changes.' },
];

export const farmerResults = [
    { value: '42%', title: 'Higher productivity', description: 'Average yield improvement with data-driven recommendations.' },
    { value: '30%', title: 'Lower costs', description: 'Less spent on inputs through better inventory management.' },
    { value: '15 hrs', title: 'Saved every week', description: 'With automated reporting and smart alerts.' },
    { value: '24/7', title: 'Expert support', description: 'Qualified agricultural engineers whenever you need them.' },
];

export const farmerSteps = [
    { title: 'Create your farm profile', description: "Set up your account with your farm's location, size and crop types." },
    { title: 'Receive expert recommendations', description: 'Get advice based on weather data, planting schedules and irrigation needs.' },
    { title: 'Connect with engineers and suppliers', description: 'Consult agricultural engineers and buy supplies directly through the platform.' },
    { title: 'Manage and track operations', description: 'Keep an eye on your orders, farm data and overall progress.' },
];

export const engineerFeatures = [
    { icon: MessagesSquare, title: 'Consultation dashboard', description: 'Prioritize requests and track farmer consultations in real time, sorted by category.' },
    { icon: Star, title: 'Performance feedback', description: 'A two-way rating system to improve service quality and follow farmer engagement.' },
    { icon: CloudSun, title: 'Weather integration', description: 'Recommendations tied to local forecasts for input timing and storage planning.' },
    { icon: Store, title: 'Sell your agricultural materials', description: 'Showcase seeds, fertilizers, pesticides and soil amendments with precision and proof.' },
];

export const engineerSteps = [
    { title: 'Create your professional profile', description: 'Detail your qualifications, areas of expertise and professional experience.' },
    { title: 'Complete verification', description: 'Submit your documents so farmers can trust the quality of our expert network.' },
    { title: 'Connect with farmers', description: 'Receive consultation requests, review farm data and provide expert advice.' },
    { title: 'Manage consultations and payments', description: 'Track your consultations and schedule, and receive payments securely.' },
];

export const dealerFeatures = [
    [
        { icon: Tractor, title: 'Equipment rental showcase', description: "Reach a wider network of farmers and maximize your fleet's utilization." },
        { icon: Radio, title: 'Real-time status', description: 'Update equipment status to keep farmers informed and manage logistics.' },
        { icon: CloudRain, title: 'Weather alerts', description: 'Hear about hazardous conditions early. Protect your equipment and your team.' },
    ],
    [
        { icon: Star, title: 'Farmer evaluation system', description: 'Ratings and feedback that build your reputation and improve your service.' },
        { icon: CreditCard, title: 'Electronic payments', description: 'Cash and digital payment options, so you get paid faster with less overhead.' },
        { icon: Bell, title: 'Maintenance alerts', description: 'Know when a machine needs attention before you rent it out again.' },
    ],
];

export const dealerSteps = [
    { title: 'Register and list your equipment', description: 'Add your equipment with its specs, daily rate and initial status.' },
    { title: 'Set maintenance and weather rules', description: 'Configure automatic alerts based on usage and environmental conditions.' },
    { title: 'Collect farmer feedback', description: 'Receive ratings from renters after each rental to improve your service.' },
    { title: 'Receive safety advisories', description: 'Get real-time warnings to prevent damage or accidents.' },
];
