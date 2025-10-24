import React, { useContext } from 'react';
import { AppContext } from '../../App';
import { IAppContext } from '../../types';

const Dashboard: React.FC = () => {
  const { orders, historicalOrders, menuItems, feedback, staff } = useContext(AppContext) as IAppContext;

  const allOrders = [...orders, ...historicalOrders];

  const completedOrders = allOrders.filter(o => o.status === 'completed');

  const totalRevenue = completedOrders.reduce((sum, order) => sum + order.finalTotal, 0);

  const totalCompletedOrders = completedOrders.length;

  const averageRating = feedback.length > 0
    ? feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length
    : 0;

  const itemSales = completedOrders.flatMap(o => o.items).reduce((acc, item) => {
    acc[item.menuItemId] = (acc[item.menuItemId] || 0) + item.quantity;
    return acc;
  }, {} as Record<string, number>);
  
  const topSellingItems = Object.entries(itemSales)
    .sort(([, qtyA], [, qtyB]) => qtyB - qtyA)
    .slice(0, 5)
    .map(([menuItemId, quantity]) => {
      const menuItem = menuItems.find(mi => mi.id === menuItemId);
      return { name: menuItem?.name || 'Unknown', quantity };
    });

  const StatCard: React.FC<{ title: string; value: string | number; icon: string }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200/80 flex items-center gap-5 transform transition-transform hover:-translate-y-1">
        <div className="text-4xl bg-brand-light p-4 rounded-full">{icon}</div>
        <div>
            <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">{title}</p>
            <p className="text-3xl font-serif font-bold text-brand-dark">{value}</p>
        </div>
    </div>
  );

  return (
    <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Tổng doanh thu" value={`${totalRevenue.toFixed(2)}đ`} icon="💰" />
            <StatCard title="Đơn đã hoàn thành" value={totalCompletedOrders} icon="🧾" />
            <StatCard title="Đánh giá TB" value={`${averageRating.toFixed(1)}/5`} icon="⭐" />
            <StatCard title="Tổng nhân viên" value={staff.length} icon="👥" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h3 className="text-2xl font-serif font-bold text-brand-dark mb-4">Món bán chạy nhất</h3>
                <ul className="space-y-4">
                    {topSellingItems.map((item, index) => (
                        <li key={index} className="flex justify-between items-center text-lg border-b border-gray-100 pb-2">
                            <span className="font-semibold">{item.name}</span>
                            <span className="font-bold text-brand-text bg-brand-light px-3 py-1 rounded-full text-base">{item.quantity} đã bán</span>
                        </li>
                    ))}
                </ul>
            </div>
             <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200/80">
                <h3 className="text-2xl font-serif font-bold text-brand-dark mb-4">Đơn hàng gần đây</h3>
                <ul className="space-y-3">
                    {allOrders.slice(-5).reverse().map(order => (
                        <li key={order.id} className="border-b border-gray-100 pb-3 mb-1 flex justify-between items-center">
                            <div>
                                <p className="font-bold text-lg">Đơn #{order.id}</p>
                                <p className="text-sm text-gray-500">{order.items.length} món - {new Date(order.createdAt).toLocaleTimeString()}</p>
                            </div>
                            <span className="font-bold text-xl">{order.finalTotal.toFixed(2)}đ</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </div>
  );
};

export default Dashboard;