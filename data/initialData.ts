import { MenuItem, Promotion, Staff } from '../types';

export const initialMenuItems: MenuItem[] = [
  { id: 'm1', name: 'Espresso', description: 'Một shot cà phê đậm đà và mạnh mẽ.', price: 2.50, category: 'Coffee', imageUrl: 'https://picsum.photos/seed/espresso/400/300', stock: 100 },
  { id: 'm2', name: 'Latte', description: 'Espresso kết hợp với sữa nóng.', price: 3.50, category: 'Coffee', imageUrl: 'https://picsum.photos/seed/latte/400/300', stock: 100 },
  { id: 'm3', name: 'Cappuccino', description: 'Espresso, sữa nóng và bọt sữa.', price: 3.50, category: 'Coffee', imageUrl: 'https://picsum.photos/seed/c cappuccino/400/300', stock: 100 },
  { id: 'm4', name: 'Trà Xanh', description: 'Trà xanh thanh mát và tốt cho sức khỏe.', price: 2.75, category: 'Tea', imageUrl: 'https://picsum.photos/seed/greentea/400/300', stock: 50 },
  { id: 'm5', name: 'Bánh Sừng Bò', description: 'Bánh sừng bò bơ, giòn xốp.', price: 2.25, category: 'Pastries', imageUrl: 'https://picsum.photos/seed/croissant/400/300', stock: 30 },
  { id: 'm6', name: 'Sandwich Gà Tây', description: 'Bánh mì sandwich gà tây cổ điển với rau củ tươi.', price: 6.50, category: 'Sandwiches', imageUrl: 'https://picsum.photos/seed/sandwich/400/300', stock: 20 },
];

export const initialPromotions: Promotion[] = [
  { id: 'p1', code: 'SALE10', discountPercentage: 10, isActive: true, minimumSpend: 10 },
  { id: 'p2', code: 'COFFEE20', discountPercentage: 20, isActive: false, minimumSpend: 20 },
];

export const initialStaff: Staff[] = [
    { id: 's1', name: 'Alice', role: 'Cashier' },
    { id: 's2', name: 'Bob', role: 'Barista' },
    { id: 's3', name: 'Charlie', role: 'Manager' },
    { id: 's4', name: 'David', role: 'Delivery' },
];