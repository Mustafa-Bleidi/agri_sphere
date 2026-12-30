import { FaFacebookF, FaInstagram, FaTiktok, FaXTwitter } from 'react-icons/fa6';

export const publicLinks = [
    { label: 'Home', to: '/' },
    { label: 'Farmers', to: '/farmer' },
    { label: 'Engineers', to: '/engineer' },
    { label: 'Dealers', to: '/equipment' },
    { label: 'FAQ', to: '/fqa' },
    { label: 'Contact', to: '/contact' },
];

export const contactInfo = {
    phone: '+963988005166',
    phoneLabel: '+963 988 005 166',
    email: 'support@agrisphere.com',
};

export const socialLinks = [
    { label: 'Facebook', href: 'https://facebook.com', icon: FaFacebookF },
    { label: 'Instagram', href: 'https://instagram.com', icon: FaInstagram },
    { label: 'X', href: 'https://x.com', icon: FaXTwitter },
    { label: 'TikTok', href: 'https://tiktok.com', icon: FaTiktok },
];

// The footer shows a link here only once it has a real address, so nobody
// lands on a dead end. Fill in `to` / `href` when the page or app exists.
export const legalLinks = [
    { label: 'Privacy policy', to: null },
    { label: 'Terms of service', to: null },
    { label: 'Cookie settings', to: null },
    { label: 'Security', to: null },
];

export const appLinks = [
    { label: 'App Store', href: null },
    { label: 'Google Play', href: null },
];
