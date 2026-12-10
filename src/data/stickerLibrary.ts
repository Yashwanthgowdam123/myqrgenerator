import type { StickerCategory } from '../types/qr';

export interface StickerDefinition {
  id: string;
  name: string;
  category: Exclude<StickerCategory, 'All'>;
  defaultCta: string;
  tags: string[];
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  'All',
  'Food & Beverages',
  'Location & Travel',
  'Shopping & Business',
  'Electronics',
  'General & Creative',
  'Classic Frames',
];

export const STICKER_LIBRARY: StickerDefinition[] = [
  // NO FRAME + RETAINED CLASSIC FRAMES (15)
  { id: 'none', name: 'No Frame', category: 'Classic Frames', defaultCta: '', tags: ['plain', 'none', 'clean'] },
  { id: 'brackets', name: 'Corner Brackets', category: 'Classic Frames', defaultCta: 'SCAN ME', tags: ['brackets', 'corners', 'minimal'] },
  { id: 'bubble-bottom', name: 'Speech Bubble', category: 'General & Creative', defaultCta: 'SCAN ME', tags: ['speech', 'bubble', 'chat', 'callout'] },
  { id: 'bubble-top', name: 'Speech Bubble Top', category: 'Classic Frames', defaultCta: 'SCAN ME', tags: ['speech', 'bubble', 'top'] },
  { id: 'ribbon', name: 'Classic Ribbon', category: 'Classic Frames', defaultCta: 'SCAN ME', tags: ['ribbon', 'banner'] },
  { id: 'badge-circle', name: 'Round Seal', category: 'Classic Frames', defaultCta: 'SCAN ME', tags: ['circle', 'seal', 'badge'] },
  { id: 'circle-stamp', name: 'Bold Stamp', category: 'Classic Frames', defaultCta: 'SCAN ME', tags: ['stamp', 'ring', 'circle'] },
  { id: 'card-bottom', name: 'Card Bottom', category: 'Classic Frames', defaultCta: 'SCAN ME', tags: ['card', 'bottom'] },
  { id: 'card-top', name: 'Card Top', category: 'Classic Frames', defaultCta: 'SCAN ME', tags: ['card', 'top'] },
  { id: 'crown-card', name: 'Royal Crown', category: 'Classic Frames', defaultCta: 'VIP ACCESS', tags: ['crown', 'royal', 'vip'] },
  { id: 'ticket', name: 'Ticket Stub', category: 'Classic Frames', defaultCta: 'ADMIT ONE', tags: ['ticket', 'event', 'stub'] },
  { id: 'receipt', name: 'Thermal Receipt', category: 'Classic Frames', defaultCta: 'E-RECEIPT', tags: ['receipt', 'order', 'pos'] },
  { id: 'tablet-stand', name: 'Counter Stand', category: 'Classic Frames', defaultCta: 'CHECK IN', tags: ['stand', 'kiosk', 'counter'] },
  { id: 'thumbs-badge', name: 'Review Badge', category: 'Classic Frames', defaultCta: 'RATE US', tags: ['review', 'thumbs', 'rating'] },
  { id: 'clapper', name: 'Clapperboard', category: 'Classic Frames', defaultCta: 'WATCH NOW', tags: ['cinema', 'clapper', 'film', 'video'] },

  // FOOD & BEVERAGES (6)
  { id: 'coffee-mug-steam', name: 'Coffee Mug & Steam', category: 'Food & Beverages', defaultCta: 'HOT MENU', tags: ['coffee', 'mug', 'steam', 'cafe', 'cup'] },
  { id: 'beer-mug', name: 'Beer Mug', category: 'Food & Beverages', defaultCta: 'TAP LIST', tags: ['beer', 'mug', 'foam', 'pub', 'bar'] },
  { id: 'coffee-cup', name: 'Takeaway Cup', category: 'Food & Beverages', defaultCta: 'ORDER AHEAD', tags: ['coffee', 'cup', 'takeaway', 'cafe'] },
  { id: 'juice-glass', name: 'Juice Glass', category: 'Food & Beverages', defaultCta: 'FRESH JUICE', tags: ['juice', 'glass', 'straw', 'drink', 'beverage'] },
  { id: 'water-bottle', name: 'Water Bottle', category: 'Food & Beverages', defaultCta: 'HYDRATE', tags: ['water', 'bottle', 'drink', 'fitness'] },
  { id: 'popcorn-bucket', name: 'Popcorn Bucket', category: 'Food & Beverages', defaultCta: 'SNACK BAR', tags: ['popcorn', 'bucket', 'cinema', 'snack'] },

  // LOCATION & TRAVEL (8)
  { id: 'map-pin', name: 'Location Map Pin', category: 'Location & Travel', defaultCta: 'FIND US', tags: ['location', 'pin', 'map', 'gps', 'directions'] },
  { id: 'folded-map', name: 'Folded Map', category: 'Location & Travel', defaultCta: 'VIEW MAP', tags: ['map', 'folded', 'travel', 'guide', 'route'] },
  { id: 'suitcase', name: 'Suitcase', category: 'Location & Travel', defaultCta: 'PACK & GO', tags: ['suitcase', 'luggage', 'travel', 'bag'] },
  { id: 'passport', name: 'Passport', category: 'Location & Travel', defaultCta: 'PASSPORT', tags: ['passport', 'travel', 'visa', 'customs'] },
  { id: 'airplane', name: 'Airplane', category: 'Location & Travel', defaultCta: 'BOARDING', tags: ['airplane', 'flight', 'plane', 'airline', 'jet'] },
  { id: 'bus', name: 'Tour Bus', category: 'Location & Travel', defaultCta: 'BUS ROUTE', tags: ['bus', 'transit', 'coach', 'shuttle'] },
  { id: 'car', name: 'Car', category: 'Location & Travel', defaultCta: 'DRIVE INFO', tags: ['car', 'auto', 'vehicle', 'ride'] },
  { id: 'train', name: 'Train', category: 'Location & Travel', defaultCta: 'RAIL PASS', tags: ['train', 'metro', 'rail', 'transit'] },

  // SHOPPING & BUSINESS (8)
  { id: 'shopping-bag', name: 'Shopping Bag', category: 'Shopping & Business', defaultCta: 'SHOP NOW', tags: ['shopping', 'bag', 'tote', 'retail'] },
  { id: 'shopping-cart', name: 'Shopping Cart', category: 'Shopping & Business', defaultCta: 'ADD TO CART', tags: ['cart', 'trolley', 'grocery', 'ecommerce'] },
  { id: 'gift-box', name: 'Gift Box', category: 'Shopping & Business', defaultCta: 'GIFT FOR YOU', tags: ['gift', 'box', 'ribbon', 'present'] },
  { id: 'storefront', name: 'Storefront Awning', category: 'Shopping & Business', defaultCta: 'VISIT SHOP', tags: ['store', 'shop', 'awning', 'retail'] },
  { id: 'tag-hang', name: 'Price Tag', category: 'Shopping & Business', defaultCta: 'PRICE & INFO', tags: ['price', 'tag', 'hangtag', 'label'] },
  { id: 'wallet', name: 'Wallet', category: 'Shopping & Business', defaultCta: 'PAY HERE', tags: ['wallet', 'leather', 'payment', 'cash'] },
  { id: 'credit-card', name: 'Credit Card', category: 'Shopping & Business', defaultCta: 'CARD & UPI', tags: ['credit', 'card', 'payment', 'bank'] },
  { id: 'package-box', name: 'Package Box', category: 'Shopping & Business', defaultCta: 'TRACK ORDER', tags: ['package', 'parcel', 'box', 'delivery', 'shipping'] },

  // ELECTRONICS (7)
  { id: 'phone', name: 'Smartphone', category: 'Electronics', defaultCta: 'OPEN APP', tags: ['phone', 'smartphone', 'mobile', 'device'] },
  { id: 'laptop', name: 'Laptop', category: 'Electronics', defaultCta: 'VISIT SITE', tags: ['laptop', 'computer', 'notebook', 'web'] },
  { id: 'desktop-monitor', name: 'Desktop Monitor', category: 'Electronics', defaultCta: 'PORTAL', tags: ['monitor', 'desktop', 'screen', 'display'] },
  { id: 'television', name: 'Television', category: 'Electronics', defaultCta: 'WATCH TV', tags: ['tv', 'television', 'retro', 'channel'] },
  { id: 'camera', name: 'Camera', category: 'Electronics', defaultCta: 'GALLERY', tags: ['camera', 'photo', 'lens', 'photography'] },
  { id: 'smartwatch', name: 'Smartwatch', category: 'Electronics', defaultCta: 'SYNC WATCH', tags: ['watch', 'smartwatch', 'wearable', 'time'] },
  { id: 'robot', name: 'Robot', category: 'Electronics', defaultCta: 'BOT LINK', tags: ['robot', 'bot', 'tech', 'automation'] },

  // GENERAL & CREATIVE (15 — plus Speech Bubble above = 16)
  { id: 'house', name: 'House', category: 'General & Creative', defaultCta: 'OPEN HOUSE', tags: ['house', 'home', 'real estate', 'property'] },
  { id: 'envelope', name: 'Envelope', category: 'General & Creative', defaultCta: 'MESSAGE US', tags: ['envelope', 'mail', 'letter', 'email'] },
  { id: 'heart', name: 'Heart', category: 'General & Creative', defaultCta: 'WITH LOVE', tags: ['heart', 'love', 'wedding', 'donate'] },
  { id: 'shield', name: 'Shield', category: 'General & Creative', defaultCta: 'VERIFIED', tags: ['shield', 'security', 'trust', 'safe'] },
  { id: 'cloud', name: 'Cloud', category: 'General & Creative', defaultCta: 'CLOUD LINK', tags: ['cloud', 'storage', 'download', 'sky'] },
  { id: 'clipboard', name: 'Clipboard', category: 'General & Creative', defaultCta: 'CHECKLIST', tags: ['clipboard', 'form', 'menu', 'board'] },
  { id: 'calendar', name: 'Calendar', category: 'General & Creative', defaultCta: 'SAVE DATE', tags: ['calendar', 'date', 'event', 'schedule'] },
  { id: 'newspaper', name: 'Newspaper', category: 'General & Creative', defaultCta: 'READ NEWS', tags: ['newspaper', 'press', 'news', 'article'] },
  { id: 'tshirt', name: 'T-Shirt', category: 'General & Creative', defaultCta: 'MERCH STORE', tags: ['tshirt', 'shirt', 'apparel', 'merch'] },
  { id: 'lightbulb', name: 'Light Bulb', category: 'General & Creative', defaultCta: 'BRIGHT IDEA', tags: ['lightbulb', 'idea', 'lamp', 'creative'] },
  { id: 'book-menu', name: 'Book', category: 'General & Creative', defaultCta: 'READ BOOK', tags: ['book', 'menu', 'guide', 'manual'] },
  { id: 'medal', name: 'Medal', category: 'General & Creative', defaultCta: 'WINNER', tags: ['medal', 'award', 'prize', 'ribbon'] },
  { id: 'certificate', name: 'Certificate', category: 'General & Creative', defaultCta: 'CERTIFIED', tags: ['certificate', 'diploma', 'official', 'award'] },
  { id: 'signboard', name: 'Hanging Signboard', category: 'General & Creative', defaultCta: 'WELCOME IN', tags: ['signboard', 'hanging', 'sign', 'pub'] },
  { id: 'arrow-down', name: 'Downward Arrow', category: 'General & Creative', defaultCta: 'SCAN HERE', tags: ['arrow', 'down', 'pointer'] },
];
