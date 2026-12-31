const farmerQuestions = [
    {
        question: "How can I get weather advice for my farm?",
        answer: "Open Smart alerts in your dashboard, enter your city and choose \"Check the forecast\". You get a warning when heavy rain is expected within 48 hours, or else the best time to irrigate.",
    },
    {
        question: "How do I request a consultation with an agricultural engineer?",
        answer: "Open Consultations in your dashboard and choose \"Ask an engineer\". Your request goes to all engineers, and the first one available answers you in a chat. The engineer can also plan a video call with you.",
    },
    {
        question: "How do I report a pest or disease in my crop?",
        answer: "Open Consultations, choose \"Ask an engineer\" and then \"Pest or disease\". Describe the problem and add a photo, and an engineer will answer you. For a quick first opinion, upload the photo to the Plant doctor.",
    },
    {
        question: "Will I receive irrigation advice?",
        answer: "Check the forecast in Smart alerts whenever you need it: it shows the best time to irrigate over the next two days, based on the chance of rain and the temperature. Alerts are not sent on their own yet.",
    },
    {
        question: "Can I purchase agricultural inputs (seeds, fertilizers, etc.) through the platform?",
        answer: "Yes, you can order inputs directly from the agricultural engineer or supplier through the platform and track the order status.",
    },
    {
        question: "How do I register?",
        answer: "Choose \"Get started\", enter your name, email address and a password, and pick your role: farmer, engineer or dealer.",
    },
    {
        question: "How do I rate the engineer or supplier?",
        answer: "Open a delivered order and choose \"Rate\" next to the product, or open a closed consultation and choose \"Rate engineer\". Give 1 to 5 stars and a comment if you like.",
    },
    {
        question: "How do I update my personal information?",
        answer: "Open Profile in your dashboard to change your name, email, phone number, farm address and password.",
    },
    {
        question: "How do I book agricultural equipment (such as a tractor or harvester)?",
        answer: "Open Equipment rental in the marketplace, choose the equipment and enter the number of days. The owner then confirms or declines your request, and you can follow it under My orders.",
    },
    {
        question: "How do I track the status of my order (purchase or rental)?",
        answer: "Open My orders. A purchase goes from pending to processing, shipped and delivered. A rental goes from quote to confirmed, active and completed.",
    },
    {
        question: "What payment methods are available?",
        answer: "You pay in cash when you receive your order or pick up the equipment. Online payment is not available yet.",
    },
];

const engineerQuestions = [
    {
        question: "How do I receive consultation requests from farmers?",
        answer: "New requests appear on your dashboard, with a count in the menu. Accept one to start a chat with the farmer.",
    },
    {
        question: "How do I know when something needs my attention?",
        answer: "The menu of your dashboard shows a count for:",
        answers: [
            'New orders for your products.',
            'New consultation requests and pest reports.',
            'Unread messages in your consultations.',
        ],
    },
    {
        question: "Can I make video calls with farmers?",
        answer: "Yes. Plan or start a video call from an active consultation. Calls open in Jitsi Meet, and the farmer joins with the link in the consultation.",
    },
    {
        question: "How do I list agricultural inputs for sale?",
        answer: "Open My store and choose \"Add product\". Enter the name, category, price and stock, and add a photo. Farmers see it in the marketplace right away.",
    },
    {
        question: "How does the platform help me manage inventory?",
        answer: "Every order takes its quantity from your stock, and a cancelled order puts it back. Smart alerts tell you which products are running low or out of stock.",
    },
    {
        question: "How do I benefit from reviews?",
        answer: "Farmers can rate your products and consultations. You see every rating and comment under Feedback, and the average rating of a product is shown in the marketplace.",
    },
];

const dealerQuestions = [
    {
        question: "How do I list my equipment for rent?",
        answer: "Open Products, choose \"Add product\" and set the listing type to \"For rent\". Enter the rates and the status, and farmers can request it.",
    },
    {
        question: "How do I update the equipment status?",
        answer: "Edit the equipment and choose a status, such as maintenance or cleaning. It changes to rented by itself when you confirm a rental, and back to available when the equipment is returned.",
    },
    {
        question: "Can I receive ratings from farmers?",
        answer: "Yes. Farmers can rate your products after delivery and your equipment after they return it. You find the ratings under Feedback.",
    },
];

const generalQuestions = [
    {
        question: "How is my account security ensured?",
        answers: [
            'Your password is stored only as a one-way hash, so nobody can read it.',
            'Other farmers cannot open your orders or your profile.',
            'Choose a long password that you do not use anywhere else.',
        ],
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
    find('Will I receive irrigation advice?'),
    find('How do I book agricultural equipment (such as a tractor or harvester)?'),
    find('What payment methods are available?'),
    {
        question: 'Can I use AgriSphere on my mobile device?',
        answer: 'Yes. AgriSphere works in the browser on phones, tablets and computers.',
    },
];
