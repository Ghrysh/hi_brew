import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  DigitalOrder,
  MenuItem,
  OrderStatus,
  Reservation,
  SeatingZone,
} from '../types';
import { generateBookingCode, generateOrderId, getTodayISO } from '../utils/format';

export type AppPage = 'landing' | 'qr-order';

interface HiBrewContextValue {
  activePage: AppPage;
  setActivePage: (page: AppPage) => void;
  tableNumber: string;
  setTableNumber: (table: string) => void;
  sessionId: string;
  cart: CartItem[];
  addToCart: (
    item: MenuItem,
    options?: {
      temp?: 'Hot' | 'Iced';
      milk?: { label: string; extraPrice: number };
      sweetness?: string;
      note?: string;
      quantity?: number;
    }
  ) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  orders: DigitalOrder[];
  activeOrderId: string | null;
  setActiveOrderId: (id: string | null) => void;
  placeOrder: (payload: {
    customerName: string;
    customerPhone?: string;
    sendWhatsAppReceipt?: boolean;
    orderType: 'dine-in' | 'takeaway';
    paymentMethod: DigitalOrder['paymentMethod'];
    notes?: string;
  }) => DigitalOrder;
  advanceOrderStatus: (orderId: string) => void;
  reservations: Reservation[];
  createReservation: (payload: {
    name: string;
    phone: string;
    date: string;
    time: string;
    guests: number;
    zone: SeatingZone;
    occasion?: string;
    notes?: string;
  }) => Reservation;
  updateReservationStatus: (id: string, status: Reservation['status']) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isStaffOpen: boolean;
  setIsStaffOpen: (open: boolean) => void;
  isReserveOpen: boolean;
  setIsReserveOpen: (open: boolean) => void;
  isQRCodesOpen: boolean;
  setIsQRCodesOpen: (open: boolean) => void;
}

const HiBrewContext = createContext<HiBrewContextValue | null>(null);

const ORDERS_STORAGE_KEY = 'hibrew_demo_orders_v1';
const RESERVATIONS_STORAGE_KEY = 'hibrew_demo_reservations_v1';

const SEED_ORDERS: DigitalOrder[] = [
  {
    id: 'HB-4821',
    tableNumber: '04',
    sessionId: 'ses-8k2m',
    customerName: 'Nadia Putri',
    orderType: 'dine-in',
    items: [
      {
        cartKey: 'seed-1',
        item: {
          id: 'tiramisu-coffee',
          name: 'Tiramisu Coffee',
          category: 'hi-lights',
          price: 40000,
          description: 'Double ristretto, rum syrup, cream cheese and chocolate topping',
          image: '/images/menu/tiramisu-coffee.webp',
        },
        quantity: 1,
        selectedTemp: 'Iced',
        unitPrice: 40000,
      },
      {
        cartKey: 'seed-2',
        item: {
          id: 'creamy-beef-mushroom',
          name: 'Creamy Beef Mushroom',
          category: 'main-heroes',
          price: 85000,
          description: 'Fragrant butter herb rice served with 100g of tender sliced beef',
          image: '/images/menu/creamy-beef-mushroom.webp',
        },
        quantity: 1,
        unitPrice: 85000,
      },
    ],
    subtotal: 125000,
    serviceCharge: 6250,
    tax: 13125,
    total: 144375,
    paymentMethod: 'QRIS',
    status: 'preparing',
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
  },
  {
    id: 'HB-4819',
    tableNumber: '11',
    sessionId: 'ses-3p9x',
    customerName: 'Raka Pratama',
    orderType: 'dine-in',
    items: [
      {
        cartKey: 'seed-3',
        item: {
          id: 'ichigo-matcha',
          name: 'Ichigo Matcha',
          category: 'matcha',
          price: 45000,
          description: 'Cold whisked matcha, strawberry milk, strawberry jam',
          image: '/images/menu/ichigo-matcha.webp',
        },
        quantity: 2,
        selectedTemp: 'Iced',
        unitPrice: 45000,
      },
    ],
    subtotal: 90000,
    serviceCharge: 4500,
    tax: 9450,
    total: 103950,
    paymentMethod: 'QRIS',
    status: 'ready',
    createdAt: new Date(Date.now() - 16 * 60 * 1000).toISOString(),
  },
];

const SEED_RESERVATIONS: Reservation[] = [
  {
    id: 'rsv-seed-1',
    bookingCode: 'RSV-7K2M',
    name: 'Alya Kusuma',
    phone: '0812-2345-8891',
    date: getTodayISO(),
    time: '12:30',
    guests: 4,
    zone: 'Indoor Cozy (AC)',
    occasion: 'Lunch Catch-up',
    notes: 'Dekat jendela kalau tersedia',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: 'rsv-seed-2',
    bookingCode: 'RSV-9P4Q',
    name: 'Dimas Santoso',
    phone: '0856-9102-3310',
    date: getTodayISO(),
    time: '16:00',
    guests: 6,
    zone: 'Outdoor Boscha Garden',
    occasion: 'Team WFC / Coffee',
    notes: 'Butuh colokan listrik untuk laptop',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
];

function parseOrderRoute() {
  if (typeof window === 'undefined') {
    return { isOrder: false, table: '07', session: 'ses-demo' };
  }
  const pathMatch = window.location.pathname.match(/^\/order\/([^/]+)(?:\/([^/]+))?\/?$/i);
  if (pathMatch) {
    const rawTable = decodeURIComponent(pathMatch[1]).replace(/\D/g, '') || pathMatch[1];
    const table = rawTable.length === 1 ? `0${rawTable}` : rawTable;
    const session = pathMatch[2]
      ? decodeURIComponent(pathMatch[2])
      : `ses-${Math.random().toString(36).slice(2, 7)}`;
    return { isOrder: true, table, session };
  }
  const params = new URLSearchParams(window.location.search);
  const t = params.get('table');
  if (t || params.get('mode') === 'order') {
    return {
      isOrder: true,
      table: (t || '07').padStart(2, '0'),
      session: params.get('session') || `ses-${Math.random().toString(36).slice(2, 7)}`,
    };
  }
  return { isOrder: false, table: '07', session: `ses-${Math.random().toString(36).slice(2, 7)}` };
}

export const HiBrewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = useMemo(() => parseOrderRoute(), []);

  const [activePage, setActivePage] = useState<AppPage>(() =>
    initialRoute.isOrder ? 'qr-order' : 'landing'
  );

  const [tableNumber, setTableNumber] = useState<string>(() => initialRoute.table);
  const [sessionId] = useState<string>(() => initialRoute.session);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isStaffOpen, setIsStaffOpen] = useState(false);
  const [isReserveOpen, setIsReserveOpen] = useState(false);
  const [isQRCodesOpen, setIsQRCodesOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const [orders, setOrders] = useState<DigitalOrder[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return SEED_ORDERS;
  });

  const [reservations, setReservations] = useState<Reservation[]>(() => {
    try {
      const saved = localStorage.getItem(RESERVATIONS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return SEED_RESERVATIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // ignore
    }
  }, [reservations]);

  const addToCart: HiBrewContextValue['addToCart'] = (item, options) => {
    const temp = options?.temp;
    const milk = options?.milk;
    const sweetness = options?.sweetness;
    const note = options?.note?.trim() || '';
    const qty = options?.quantity ?? 1;
    const extraPrice = milk?.extraPrice ?? 0;
    const unitPrice = item.price + extraPrice;
    const cartKey = `${item.id}|${temp ?? ''}|${milk?.label ?? ''}|${sweetness ?? ''}|${note}`;

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.cartKey === cartKey);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [
        ...prev,
        {
          cartKey,
          item,
          quantity: qty,
          selectedTemp: temp,
          selectedMilk: milk,
          selectedSweetness: sweetness,
          note: note || undefined,
          unitPrice,
        },
      ];
    });
  };

  const updateQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cart]
  );

  const placeOrder: HiBrewContextValue['placeOrder'] = ({
    customerName,
    customerPhone,
    sendWhatsAppReceipt,
    orderType,
    paymentMethod,
    notes,
  }) => {
    const subtotal = cartSubtotal;
    const serviceCharge = Math.round(subtotal * 0.05);
    const tax = Math.round((subtotal + serviceCharge) * 0.1);
    const total = subtotal + serviceCharge + tax;

    const newOrder: DigitalOrder = {
      id: generateOrderId(),
      tableNumber: orderType === 'dine-in' ? tableNumber : 'TAKEAWAY',
      sessionId,
      customerName: customerName.trim() || 'Anak Rumahan',
      customerPhone: customerPhone?.trim() || undefined,
      sendWhatsAppReceipt,
      orderType,
      items: [...cart],
      subtotal,
      serviceCharge,
      tax,
      total,
      paymentMethod,
      status: 'received',
      createdAt: new Date().toISOString(),
      notes: notes?.trim() || undefined,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newOrder.id);
    setCart([]);
    return newOrder;
  };

  const advanceOrderStatus = (orderId: string) => {
    const flow: OrderStatus[] = ['received', 'preparing', 'ready', 'served'];
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = flow.indexOf(order.status);
        const nextStatus = flow[Math.min(idx + 1, flow.length - 1)];
        return { ...order, status: nextStatus };
      })
    );
  };

  const createReservation: HiBrewContextValue['createReservation'] = (payload) => {
    const newReservation: Reservation = {
      id: `rsv-${Date.now()}`,
      bookingCode: generateBookingCode(),
      ...payload,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    setReservations((prev) => [newReservation, ...prev]);
    return newReservation;
  };

  const updateReservationStatus = (id: string, status: Reservation['status']) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  return (
    <HiBrewContext.Provider
      value={{
        activePage,
        setActivePage,
        tableNumber,
        setTableNumber,
        sessionId,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        orders,
        activeOrderId,
        setActiveOrderId,
        placeOrder,
        advanceOrderStatus,
        reservations,
        createReservation,
        updateReservationStatus,
        isCartOpen,
        setIsCartOpen,
        isStaffOpen,
        setIsStaffOpen,
        isReserveOpen,
        setIsReserveOpen,
        isQRCodesOpen,
        setIsQRCodesOpen,
      }}
    >
      {children}
    </HiBrewContext.Provider>
  );
};

export function useHiBrew() {
  const ctx = useContext(HiBrewContext);
  if (!ctx) throw new Error('useHiBrew must be used within HiBrewProvider');
  return ctx;
}
