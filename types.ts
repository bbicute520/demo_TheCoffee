// FIX: Import Dispatch and SetStateAction from 'react' to resolve 'React' namespace errors.
import type { Dispatch, SetStateAction } from 'react';

export type Role = 'customer' | 'cashier' | 'barista' | 'manager' | 'delivery' | null;

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Coffee' | 'Tea' | 'Pastries' | 'Sandwiches';
  imageUrl: string;
  stock: number;
}

export interface Promotion {
  id: string;
  code: string;
  discountPercentage: number;
  isActive: boolean;
  minimumSpend: number; // Added for re-validation
}

export interface Staff {
  id: string;
  name: string;
  role: 'Cashier' | 'Barista' | 'Manager' | 'Delivery';
}

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export type OrderStatus = 'pending' | 'paid' | 'preparing' | 'ready' | 'delivering' | 'completed' | 'cancelled';
export type OrderType = 'take-away' | 'delivery';

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  discount: number;
  finalTotal: number;
  status: OrderStatus;
  orderType: OrderType;
  customerInfo?: {
    name: string;
    address: string;
    phone?: string; // Added for delivery
  };
  createdAt: string; // ISO string
  paymentMethod?: 'cash' | 'card' | 'transfer';
  createdByStaffId?: string;
}

export interface Feedback {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string; // ISO string
}

export interface ShiftState {
  isActive: boolean;
  startTime: string | null;
  initialCash: number;
}

export interface IAppContext {
  role: Role;
  // FIX: Use Dispatch and SetStateAction types.
  setRole: Dispatch<SetStateAction<Role>>;
  menuItems: MenuItem[];
  // FIX: Use Dispatch and SetStateAction types.
  setMenuItems: Dispatch<SetStateAction<MenuItem[]>>;
  promotions: Promotion[];
  // FIX: Use Dispatch and SetStateAction types.
  setPromotions: Dispatch<SetStateAction<Promotion[]>>;
  staff: Staff[];
  // FIX: Use Dispatch and SetStateAction types.
  setStaff: Dispatch<SetStateAction<Staff[]>>;
  orders: Order[];
  // FIX: Use Dispatch and SetStateAction types.
  setOrders: Dispatch<SetStateAction<Order[]>>;
  feedback: Feedback[];
  // FIX: Use Dispatch and SetStateAction types.
  setFeedback: Dispatch<SetStateAction<Feedback[]>>;
  cashDrawerAmount: number;
  // FIX: Use Dispatch and SetStateAction types.
  setCashDrawerAmount: Dispatch<SetStateAction<number>>;
  historicalOrders: Order[];
  // FIX: Use Dispatch and SetStateAction types.
  setHistoricalOrders: Dispatch<SetStateAction<Order[]>>;
  generateOrderId: () => string;
  finalizeOrder: (orderId: string, finalStatus: 'completed' | 'cancelled') => void;
  shiftState: ShiftState;
  setShiftState: Dispatch<SetStateAction<ShiftState>>;
}