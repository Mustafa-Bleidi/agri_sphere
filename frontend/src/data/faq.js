const farmerQuestions = [
    {
        question: "How can I receive accurate weather forecasts for my farm?",
        answer: "GPS data from your farm's location is combined with real-time weather sources to provide real-time weather forecasts, such as \"Heavy rain expected within 48 hours,\" directly through the app or website.",
    },
    {
        question: "Can I get recommended planting and harvesting dates?",
        answer: "Yes, the system analyzes crop type, soil characteristics, and climate data to provide intelligent recommendations on the best planting and harvesting dates.",
    },
    {
        question: "How do I request a consultation with an agricultural engineer?",
        answer: "You can request a text or video consultation directly from within the app. Your request will be forwarded to the appropriate engineer, and you will receive a notification when they are available.",
    },
    {
        question: "Will I receive notifications about government subsidies or offers?",
        answer: "Yes, the platform sends instant notifications about government subsidies, discounts on seeds or fertilizers, and special offers related to your farming activities.",
    },
    {
        question: "How do I report a pest or disease in my crop? ",
        answer: "You can upload a photo of the pest or damage, and it will be automatically forwarded to an agricultural engineer for analysis and treatment recommendations.",
    },
    {
        question: "Will I receive irrigation reminders?",
        answer: "Yes, daily irrigation reminders are sent based on soil moisture data and the actual weather conditions at your farm location.",
    },
    {
        question: "Can I purchase agricultural inputs (seeds, fertilizers, etc.) through the platform?",
        answer: "Yes, you can order inputs directly from the agricultural engineer or supplier through the platform and track the order status.",
    },
    {
        question: "How do I register?",
        answer: "You can create a new account using your email address or phone number, with support for secure multi-factor authentication.",
    },
    {
        question: "How do I rate the engineer or supplier?",
        answer: "After each service (consultation, purchase, rental), you can rate the provider from 1 to 5 stars with an optional comment to help improve service quality.",
    },
    {
        question: "How do I update my personal information?",
        answer: "You can manage your data (name, gender, date of birth, phone number, address) through the \"My Profile\" section of the application.",
    },
    {
        question: "How do I book agricultural equipment (such as a tractor or harvester)?",
        answer: "Select the desired equipment, then choose the date and time. After the owner confirms the booking, you will receive a notification and begin tracking the status.",
    },
    {
        question: "How do I track the status of my order (purchase or rental)?",
        answer: "The order status is displayed through clear stages: \"Processing,\" \"On the Way,\" \"Delivered.\"",
    },
    {
        question: "What payment methods are available?",
        answer: "You can pay in cash upon delivery or electronically via local wallets or Scripe, depending on service availability in your area.",
    },
    {
        question: "How do I send a text report to the agricultural engineer?",
        answer: "Through the consultation page, you can write a text report describing the problem you are facing, and the engineer will receive it immediately with an alert.",
    },
];

const engineerQuestions = [
    {
        question: "How do I receive consultation requests from farmers?",
        answer: "Requests (text or video) will appear on your personal dashboard, with instant notifications when a new request is received.",
    },
    {
        question: "When will I receive important alerts?",
        answer: "You will receive instant alerts when:",
        answers: [
            'A farmer reports a pest or disease.',
            'A farmer requests to purchase agricultural supplies from you.',
            'There is a new consultation pending.',
        ],
    },
    {
        question: "Can I make video calls with farmers?",
        answer: "Yes, the platform supports live video calls within the app, facilitating remote diagnosis and consultation.",
    },
    {
        question: "How do I list agricultural inputs for sale?",
        answer: "You can enter product details (name, price, available quantity) from the dashboard, and they will be displayed to eligible farmers.",
    },
    {
        question: "How does the platform help me manage inventory?",
        answer: "Inventory is linked to weather forecasts to provide smart recommendations, such as: \"Avoid selling pesticides 3 days before heavy rain.\"",
    },
    {
        question: "How do I benefit from reviews?",
        answer: "Reviews help you understand farmer satisfaction levels and are used to improve the quality of materials and consultations provided. You can view farmer ratings and feedback to improve the quality of your services.",
    },
];

const dealerQuestions = [
    {
        question: "How do I list my equipment for rent?",
        answer: "Add equipment details (type, daily rate, status: ready/under maintenance/reserved) from the control panel, and it will be instantly displayed to farmers.",
    },
    {
        question: "Do I receive automatic maintenance alerts?",
        answer: "Yes, automatic maintenance notifications are sent based on operating hours and weather conditions (e.g., \"Change tractor oil after 100 hours\").",
    },
    {
        question: "How do I update the equipment status?",
        answer: "You can manually update the status (e.g., \"Repaired\") or leave it to update automatically based on performance data.",
    },
    {
        question: "Can I receive ratings from farmers?",
        answer: "Yes, after each rental, farmers can rate you with a star and a comment, which enhances your credibility and service quality.",
    },
    {
        question: "Do I receive equipment safety alerts?",
        answer: "Yes, safety alerts are sent advising against operating the equipment in hazardous conditions (e.g., frost, high winds, heavy rain).",
    },
];

const generalQuestions = [
    {
        question: "How is my account security ensured?",
        answers: [
            'Multi-factor authentication (MFA) is supported.',
            'Strong password policies (minimum 8 characters, include numbers and symbols, periodic renewal).',
            'Full encryption of sensitive data (such as personal information and payment details).',
        ],
    },
    {
        question: "Is data protected when offline?",
        answer: "Yes, data stored locally on the device is encrypted and securely synced when the connection is restored.",
    },
    {
        question: "How was the user experience designed?",
        answer: "The Figma tool was used to design a simple and seamless user interface, compatible with 1440 x 1024 screen resolution, and supporting smooth navigation between services.",
    },
];


/** Question groups, in display order. `id` doubles as the topic filter value. */
export const faqTopics = [
    { id: 'farmer', title: 'For farmers', questions: farmerQuestions },
    { id: 'engineer', title: 'For agricultural engineers', questions: engineerQuestions },
    { id: 'dealer', title: 'For equipment dealers', questions: dealerQuestions },
    { id: 'general', title: 'For all users', questions: generalQuestions },
];

const find = (question) => farmerQuestions.find((item) => item.question === question);

/** Short list for the home page. */
export const homeQuestions = [
    {
        question: 'How do I get started with AgriSphere?',
        answer: 'Create an account as a farmer, engineer or equipment dealer. Once you log in, your dashboard opens with the tools for your role.',
    },
    find('How do I request a consultation with an agricultural engineer?'),
    find('Can I get recommended planting and harvesting dates?'),
    find('Will I receive irrigation reminders?'),
    find('Will I receive notifications about government subsidies or offers?'),
    {
        question: 'Can I use AgriSphere on my mobile device?',
        answer: 'Yes. AgriSphere works in the browser on phones, tablets and computers.',
    },
    {
        question: 'What types of crops does AgriSphere support?',
        answer: 'Cereals such as wheat, rice and corn, vegetables such as tomato and potato, and fiber crops such as cotton, among more than 50 varieties.',
    },
];
