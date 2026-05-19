import {
  BarChart3,
  Globe2,
  Headphones,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Upload,
  Wallet,
  Zap,
} from 'lucide-react'
import {
  ADMIN_LOGIN_PATH,
  LANDING_PATH,
  SELLER_LOGIN_PATH,
  SELLER_REGISTER_PATH,
} from './landingRoutes'

export {
  ADMIN_LOGIN_PATH,
  LANDING_PATH,
  SELLER_LOGIN_PATH,
  SELLER_REGISTER_PATH,
}

export const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'features', label: 'Features', href: '#features' },
  { id: 'how-it-works', label: 'How It Works', href: '#how-it-works' },
  { id: 'testimonials', label: 'Testimonials', href: '#testimonials' },
  { id: 'faq', label: 'FAQ', href: '#faq' },
  { id: 'contact', label: 'Contact', href: '#contact' },
]

export const HERO_BADGES = [
  'Secure Payments',
  'Fast Payouts',
  'Easy Product Upload',
]

export const SECTION_COPY = {
  features: {
    eyebrow: 'Platform features',
    title: 'Everything to run your artisan shop',
    subtitle:
      'Modern seller tools — upload, sell, analyse, and support customers from one professional workspace.',
  },
  benefits: {
    eyebrow: 'Why ArtisanHub',
    title: 'Built for handmade sellers who want to scale',
    subtitle:
      'Low friction setup, nationwide reach, and a marketplace that celebrates craft — not mass production.',
  },
}

export const FEATURE_CARDS = [
  {
    icon: Upload,
    title: 'Easy Product Upload',
    description: 'List products with images, variants, and inventory in a guided, bulk-friendly flow.',
  },
  {
    icon: LayoutDashboard,
    title: 'Seller Dashboard',
    description: 'A clean command centre for revenue, orders, and shop health — matching your ArtisanHub experience.',
  },
  {
    icon: Package,
    title: 'Order Management',
    description: 'Track every order from confirmation to dispatch with real-time status and notifications.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    description: 'Protected transactions, transparent fees, and reliable settlement cycles.',
  },
  {
    icon: Globe2,
    title: 'Customer Reach',
    description: 'Connect with buyers across India who actively seek authentic handmade products.',
  },
  {
    icon: BarChart3,
    title: 'Sales Analytics',
    description: 'Revenue trends, best sellers, and growth insights tailored for artisan businesses.',
  },
  {
    icon: Wallet,
    title: 'Fast Withdrawals',
    description: 'Clear earnings breakdowns and predictable payout schedules you can plan around.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description: 'Dedicated seller support when you need help with listings, orders, or payouts.',
  },
]

export const STEPS = [
  {
    step: '01',
    title: 'Register as Seller',
    text: 'Create your shop profile, verify details, and get approved by our team.',
  },
  {
    step: '02',
    title: 'Upload Products',
    text: 'Add photos, craft stories, pricing, and stock for each handmade listing.',
  },
  {
    step: '03',
    title: 'Receive Orders',
    text: 'Get instant notifications and fulfil orders from your seller dashboard.',
  },
  {
    step: '04',
    title: 'Grow Your Business',
    text: 'Use analytics and marketplace reach to scale revenue month over month.',
  },
]

export const BENEFITS = [
  'Low setup cost — start selling without heavy upfront fees',
  'Easy management from a single seller dashboard',
  'Trusted platform with secure payments and verified buyers',
  'Fast seller growth with analytics and visibility tools',
  'Nationwide customers across major Indian markets',
  'Artisan-focused marketplace that values craft and story',
]

export const STATS = [
  { value: 10000, suffix: '+', label: 'Customers' },
  { value: 500, suffix: '+', label: 'Sellers' },
  { value: 50000, suffix: '+', label: 'Orders' },
  { value: 99, suffix: '%', label: 'Satisfaction' },
]

export const PRICING_PLANS = [
  {
    name: 'Starter',
    price: 'Free',
    period: 'to join',
    description: 'Perfect for new artisans testing the marketplace.',
    features: ['Unlimited product listings', 'Standard order tools', 'Email support', 'Weekly payouts'],
    highlighted: false,
    cta: 'Start Selling',
    ctaPath: SELLER_REGISTER_PATH,
  },
  {
    name: 'Growth',
    price: '5%',
    period: 'per sale',
    description: 'Most popular — full tools for scaling handmade brands.',
    features: [
      'Everything in Starter',
      'Priority listing visibility',
      'Advanced analytics',
      'Faster payout cycles',
    ],
    highlighted: true,
    cta: 'Get Started',
    ctaPath: SELLER_REGISTER_PATH,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'partnerships',
    description: 'For established craft houses and cooperative groups.',
    features: [
      'Dedicated account manager',
      'Custom commission structure',
      'Bulk catalog tools',
      'Marketing campaigns',
    ],
    highlighted: false,
    cta: 'Contact Sales',
    ctaPath: '#contact',
  },
]

export const TESTIMONIALS = [
  {
    name: 'Rutuja Patil',
    role: 'Handloom Textiles · Pune',
    quote:
      'ArtisanHub gave my saree studio a national audience. Uploading products and tracking orders feels as smooth as any major ecommerce platform.',
    rating: 5,
  },
  {
    name: 'Arjun Mehta',
    role: 'Brass Decor · Moradabad',
    quote:
      'The seller dashboard is clean and professional. I spend more time crafting and less time managing spreadsheets.',
    rating: 5,
  },
  {
    name: 'Lakshmi Iyer',
    role: 'Terracotta Pottery · Chennai',
    quote:
      'Customers here understand handmade value. My repeat orders grew significantly within six months of joining.',
    rating: 5,
  },
  {
    name: 'Vikram Singh',
    role: 'Wooden Toys · Jaipur',
    quote:
      'Fast payouts and clear analytics helped me plan inventory better. This feels like a real startup product, not a basic listing site.',
    rating: 5,
  },
]

export const FAQ_ITEMS = [
  {
    q: 'How do I start selling on ArtisanHub?',
    a: 'Click Start Selling, complete seller registration, upload your handmade products, and submit for verification. Once approved, your shop goes live to customers across India.',
  },
  {
    q: 'Is registration free?',
    a: 'Yes. Creating a seller account is free. You pay a commission only when you make a sale, as outlined in our pricing section.',
  },
  {
    q: 'How do payments and payouts work?',
    a: 'Customer payments are processed securely. Your earnings appear in the Earnings section with a full breakdown. Payouts follow a defined settlement cycle.',
  },
  {
    q: 'How does delivery and order fulfilment work?',
    a: 'Manage dispatch from the Orders module. Update tracking status so buyers stay informed through standard shipping workflows.',
  },
  {
    q: 'Can I sell outside my city?',
    a: 'Yes. ArtisanHub is built for nationwide reach — list once and sell to customers across India from your seller dashboard.',
  },
]

export const FOOTER_COLUMNS = [
  {
    title: 'About',
    links: [
      { label: 'Our Story', href: '#home' },
      { label: 'Marketplace', href: '#features' },
      { label: 'Success Stories', href: '#testimonials' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: '#home' },
      { label: 'Careers', href: '#contact' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Seller',
    links: [
      { label: 'Become a Seller', href: SELLER_REGISTER_PATH, isRoute: true },
      { label: 'Seller Login', href: SELLER_LOGIN_PATH, isRoute: true },
      { label: 'How It Works', href: '#how-it-works' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'FAQ', href: '#faq' },
      { label: 'Help Center', href: '#contact' },
      { label: 'Contact Support', href: '#contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '#' },
      { label: 'Terms of Service', href: '#' },
      { label: 'Admin Login', href: ADMIN_LOGIN_PATH, isRoute: true },
    ],
  },
]
