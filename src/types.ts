export type MenuCategoryId =
  | 'hi-lights'
  | 'espresso'
  | 'matcha'
  | 'non-coffee'
  | 'main-heroes'
  | 'grill-delicantara'
  | 'brunch-sidekicks'
  | 'pasta-pizza'
  | 'bakery-sweets';

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  subtitle: string;
  group: 'drinks' | 'food' | 'bakery';
}

export interface MenuCustomization {
  temp?: ('Hot' | 'Iced')[];
  milk?: { label: string; extraPrice: number }[];
  sweetness?: string[];
  extras?: { label: string; extraPrice: number }[];
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategoryId;
  price: number; // in IDR (e.g., 40000)
  description: string;
  image: string;
  badge?: 'Signature' | 'Best Seller' | 'New' | 'House Favorite';
  tags?: string[];
  customization?: MenuCustomization;
}

export interface CartItem {
  cartKey: string;
  item: MenuItem;
  quantity: number;
  selectedTemp?: 'Hot' | 'Iced';
  selectedMilk?: { label: string; extraPrice: number };
  selectedSweetness?: string;
  note?: string;
  unitPrice: number;
}

export type OrderStatus = 'received' | 'preparing' | 'ready' | 'served';

export interface DigitalOrder {
  id: string;
  tableNumber: string;
  sessionId: string;
  customerName: string;
  customerPhone?: string;
  sendWhatsAppReceipt?: boolean;
  orderType: 'dine-in' | 'takeaway';
  items: CartItem[];
  subtotal: number;
  serviceCharge: number;
  tax: number;
  total: number;
  paymentMethod: 'QRIS' | 'Pay at Cashier' | 'GoPay / OVO';
  status: OrderStatus;
  createdAt: string;
  notes?: string;
}

export type SeatingZone =
  | 'Indoor Cozy (AC)'
  | 'Outdoor Boscha Garden'
  | 'Slow Bar Counter'
  | 'Communal Work Table';

export interface Reservation {
  id: string;
  bookingCode: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  zone: SeatingZone;
  occasion?: string;
  notes?: string;
  status: 'confirmed' | 'seated' | 'completed';
  createdAt: string;
}
