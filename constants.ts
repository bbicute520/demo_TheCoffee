import { Role } from './types';

export const BRAND_COLORS = {
  dark: '#362222',
  text: '#594545',
  light: '#FFF8EA',
  accent: '#9E7676',
};

export const ROLES: { id: Exclude<Role, null>; name: string; description: string }[] = [
    { id: 'customer', name: 'Khách hàng', description: 'Duyệt menu, đặt hàng và để lại phản hồi.' },
    { id: 'cashier', name: 'Thu ngân', description: 'Tạo đơn hàng mới, nhận thanh toán từ khách.' },
    { id: 'barista', name: 'Pha chế', description: 'Xem các đơn hàng đang chờ và chuẩn bị đồ uống.' },
    { id: 'delivery', name: 'Giao hàng', description: 'Xem và quản lý các đơn hàng giao đi.' },
    { id: 'manager', name: 'Quản lý', description: 'Giám sát tổng thể, quản lý thực đơn & nhân viên.' },
];

export const LOCAL_STORAGE_KEYS = {
    ROLE: 'app-role',
    MENU_ITEMS: 'app-menu',
    PROMOTIONS: 'app-promos',
    STAFF: 'app-staff',
    ACTIVE_ORDERS: 'app-orders',
    FEEDBACK: 'app-feedback',
    CASH_DRAWER: 'app-cash-drawer',
    HISTORICAL_ORDERS: 'app-historical-orders',
    ORDER_COUNTER: 'app-order-counter',
    SHIFT_STATE: 'app-shift-state',
};