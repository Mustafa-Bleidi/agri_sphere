import {
    Bell, Bug, ChartColumn, ClipboardList, CloudRain, CreditCard, Droplets, MessagesSquare, Radio,
    ShoppingCart, Star, Stethoscope, Store, Tractor, UserCog,
} from 'lucide-react';

export const homeSteps = [
    { title: 'Create your account', description: 'Register as a farmer, engineer or equipment dealer.' },
    { title: 'Connect and trade', description: 'Farmers ask engineers, buy supplies and rent equipment. Engineers and dealers handle their orders.' },
    { title: 'Check smart alerts', description: 'See when to irrigate, when heavy rain is coming and which products run low.' },
    { title: 'Rate and improve', description: 'Farmers rate products and consultations, so good service gets noticed.' },
];

export const homeBenefits = [
    { icon: CloudRain, title: 'Weather and irrigation advice', description: 'A warning before heavy rain and the best time to irrigate in your city.' },
    { icon: Stethoscope, title: 'Plant doctor', description: 'Upload a photo of a sick plant and get an AI diagnosis with a next step.' },
    { icon: MessagesSquare, title: 'Talk to an engineer', description: 'Ask agricultural engineers about pests, crops and equipment, by chat or video call.' },
    { icon: Tractor, title: 'Equipment rental', description: 'Find tractors, harvesters and tools from dealers, and rent them by the day.' },
    { icon: Store, title: 'Supplies marketplace', description: 'Buy seeds, fertilizers and tools from engineers and dealers, or list your own.' },
    { icon: ChartColumn, title: 'Clear order tracking', description: 'Follow every purchase and rental from request to delivery.' },
];

export const crops = [
    { name: 'Rice', type: 'Cereal', growth: '120–150 days', water: 'High' },
    { name: 'Wheat', type: 'Cereal', growth: '90–120 days', water: 'Medium' },
    { name: 'Corn', type: 'Cereal', growth: '60–100 days', water: 'Medium to high' },
    { name: 'Tomato', type: 'Vegetable', growth: '60–85 days', water: 'Medium' },
    { name: 'Potato', type: 'Vegetable', growth: '70–120 days', water: 'Medium' },
    { name: 'Cotton', type: 'Fiber', growth: '150–180 days', water: 'High' },
];

export const farmerFeatures = [
    { icon: CloudRain, title: 'Weather alerts', description: 'Know when heavy rain is expected in your city within the next two days.' },
    { icon: Droplets, title: 'Irrigation advice', description: 'See the best time to irrigate, based on rain and temperature.' },
    { icon: Stethoscope, title: 'Plant doctor', description: 'Photograph a sick plant and get an AI diagnosis with a recommended next step.' },
    { icon: MessagesSquare, title: 'Expert consultations', description: 'Ask an agricultural engineer and talk by chat or video call.' },
    { icon: Bug, title: 'Pest reporting', description: 'Report pests with a photo and get treatment advice from an engineer.' },
    { icon: ShoppingCart, title: 'Marketplace', description: 'Order seeds, fertilizers and tools directly from the sellers.' },
    { icon: Tractor, title: 'Equipment rental', description: 'Rent tractors and other machines by the day.' },
    { icon: Star, title: 'Ratings you can trust', description: 'Only farmers who received a product can rate it.' },
    { icon: UserCog, title: 'Your profile', description: 'Keep your contact details and farm address up to date in one place.' },
];

export const farmerResults = [
    { value: '42%', title: 'Higher productivity', description: 'Average yield improvement with data-driven recommendations.' },
    { value: '30%', title: 'Lower costs', description: 'Less spent on inputs through better inventory management.' },
    { value: '15 hrs', title: 'Saved every week', description: 'With automated reporting and smart alerts.' },
    { value: '24/7', title: 'Expert support', description: 'Qualified agricultural engineers whenever you need them.' },
];

export const farmerSteps = [
    { title: 'Create your account', description: 'Sign up as a farmer and add your farm address.' },
    { title: 'Check your alerts', description: 'Get irrigation and weather advice for your city.' },
    { title: 'Ask and order', description: 'Consult agricultural engineers, buy supplies and rent equipment.' },
    { title: 'Follow your orders', description: 'See the status of every purchase and rental, and rate what you received.' },
];

export const engineerFeatures = [
    { icon: MessagesSquare, title: 'Consultations', description: 'See new questions and pest reports from farmers, and answer by chat or video call.' },
    { icon: Star, title: 'Performance feedback', description: 'Farmers rate your consultations and products, and you see every comment.' },
    { icon: Bell, title: 'Stock alerts', description: 'Find out which of your products are running low or out of stock.' },
    { icon: Store, title: 'Sell your agricultural materials', description: 'List seeds, fertilizers and pesticides, and handle the orders in one place.' },
];

export const engineerSteps = [
    { title: 'Create your account', description: 'Sign up as an agricultural engineer.' },
    { title: 'Accept requests', description: 'Choose the questions and pest reports you want to answer.' },
    { title: 'Advise farmers', description: 'Talk by chat, and plan a video call when you need to see more.' },
    { title: 'Sell your products', description: 'List your supplies and follow each order until it is delivered.' },
];

export const dealerFeatures = [
    [
        { icon: Tractor, title: 'Equipment rental', description: 'Offer your machines to farmers with hourly, daily, weekly and monthly rates.' },
        { icon: Radio, title: 'Live status', description: 'Confirmed equipment is marked as rented until it is returned, so it is never booked twice.' },
        { icon: ClipboardList, title: 'Order management', description: 'Accept, ship and deliver orders, or decline them, in a few taps.' },
    ],
    [
        { icon: Star, title: 'Farmer ratings', description: 'Ratings and comments that build your reputation and improve your service.' },
        { icon: CreditCard, title: 'Cash on delivery', description: 'Farmers pay when they receive the goods or pick up the equipment.' },
        { icon: Bell, title: 'Stock alerts', description: 'See which products are running low before you miss a sale.' },
    ],
];

export const dealerSteps = [
    { title: 'Register and list your equipment', description: 'Add your machines and products with rates, stock and photos.' },
    { title: 'Confirm requests', description: 'Farmers send an order or rental request, and you accept or decline it.' },
    { title: 'Hand over and get paid', description: 'Farmers pay in cash when they receive the goods.' },
    { title: 'Collect ratings', description: 'Farmers rate you after delivery or return.' },
];
