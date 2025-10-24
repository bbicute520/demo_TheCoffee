import React, { useContext, useMemo, useState, useEffect } from 'react';
import { AppContext } from '../../App';
import { Order, IAppContext } from '../../types';
import Header from '../../components/Header';
import { Coffee, Check, AlertTriangle } from 'lucide-react';

const BaristaView: React.FC = () => {
  const { orders, setOrders, menuItems } = useContext(AppContext) as IAppContext;
  const [newOrderIds, setNewOrderIds] = useState<string[]>([]);

  const activeOrders = useMemo(() => orders.filter(o => o.status === 'paid' || o.status === 'preparing'), [orders]);

  // Effect to detect and highlight new orders
  useEffect(() => {
    // On mount, we don't know which are "new", so we just use the current active orders.
    // The main purpose is to catch changes *while* the component is mounted.
    const currentOrderIds = activeOrders.map(o => o.id);
    
    // Find IDs that are in current orders but not in the previous state (captured by the closure)
    // This isn't perfect on first load but works for subsequent additions.
    const newOrders = activeOrders.filter(o => o.status === 'paid' && !newOrderIds.includes(o.id));
    
    if (newOrders.length > 0) {
        const ids = newOrders.map(o => o.id);
        setNewOrderIds(prev => [...prev, ...ids]);
        ids.forEach(id => {
            setTimeout(() => {
                setNewOrderIds(prev => prev.filter(prevId => prevId !== id));
            }, 5000); // Highlight for 5 seconds
        });
    }
  }, [orders]);


  const updateOrderStatus = (orderId: string, status: 'preparing' | 'ready') => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const lowStockItems = useMemo(() => {
    return menuItems.filter(item => item.stock <= 10).sort((a,b) => a.stock - b.stock);
  }, [menuItems]);
  
  return (
    <div className="min-h-screen bg-brand-light/80">
      <Header role="barista" title="Hàng chờ pha chế" />
      <main className="container mx-auto p-4 lg:p-8">
        {lowStockItems.length > 0 && (
            <div className="bg-orange-100 border-l-4 border-orange-500 text-orange-700 p-4 rounded-lg mb-8 shadow-md" role="alert">
                <div className="flex items-center">
                    <AlertTriangle className="h-6 w-6 mr-3" />
                    <h3 className="text-xl font-bold font-serif">Báo cáo Tồn kho Thấp</h3>
                </div>
                <ul className="mt-3 list-disc list-inside space-y-1">
                    {lowStockItems.map(item => (
                        <li key={item.id}>
                           <span className="font-semibold">{item.name}</span> - Chỉ còn <span className="font-bold">{item.stock}</span> sản phẩm.
                        </li>
                    ))}
                </ul>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {activeOrders.length > 0 ? activeOrders.sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map(order => {
            const isNew = newOrderIds.includes(order.id);
            return (
            <div key={order.id} className={`bg-white rounded-2xl shadow-lg border border-gray-200/80 p-6 flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${isNew ? 'animate-pulse ring-4 ring-green-400' : ''}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-serif font-bold text-brand-dark">Đơn #{order.id.slice(-6)}</h3>
                    {order.orderType === 'delivery' && (
                        <div className="flex items-center gap-1.5 mt-1 text-sm font-bold text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                           <span>🚚</span>
                           <span>Giao hàng</span>
                        </div>
                    )}
                </div>
                <span className={`px-3 py-1 text-xs font-bold rounded-full capitalize 
                  ${order.status === 'paid' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {order.status === 'paid' ? 'Mới' : 'Đang chuẩn bị'}
                </span>
              </div>
              <div className="border-t border-b border-gray-200 py-4 my-3 flex-grow">
                <ul className="space-y-3">
                  {order.items.map(item => {
                    const menuItem = menuItems.find(mi => mi.id === item.menuItemId);
                    return (
                        <li key={item.menuItemId} className="flex items-center gap-4">
                            <img src={menuItem?.imageUrl} alt={item.name} className="w-14 h-14 object-cover rounded-lg border flex-shrink-0"/>
                            <div className="flex-grow min-w-0">
                                <span className="font-bold text-base text-brand-text truncate block">{item.name}</span>
                                <span className="text-gray-500 font-semibold text-sm">Số lượng: {item.quantity}</span>
                            </div>
                        </li>
                    )
                  })}
                </ul>
              </div>
              <div className="mt-4">
                {order.status === 'paid' && (
                  <button 
                    onClick={() => updateOrderStatus(order.id, 'preparing')}
                    className="w-full bg-yellow-500 text-white font-bold py-3 rounded-lg shadow hover:bg-yellow-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Coffee size={18}/> Bắt đầu chuẩn bị
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button 
                    onClick={() => updateOrderStatus(order.id, 'ready')}
                    className="w-full bg-green-500 text-white font-bold py-3 rounded-lg shadow hover:bg-green-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Check size={18}/> Đánh dấu Sẵn sàng
                  </button>
                )}
              </div>
            </div>
          )}) : (
            <div className="col-span-full text-center py-20">
                <h2 className="text-4xl font-serif text-gray-400">Không có đơn hàng nào.</h2>
                <p className="text-gray-500 mt-2">Giờ giải lao thôi! ☕️</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default BaristaView;