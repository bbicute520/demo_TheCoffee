import React, { useContext, useState, useMemo } from 'react';
import { AppContext } from '../../App';
import { IAppContext, Order } from '../../types';
import Header from '../../components/Header';
import { Truck, CheckCircle, Package, Phone } from 'lucide-react';

const DeliveryView: React.FC = () => {
    const { orders, setOrders, finalizeOrder, historicalOrders } = useContext(AppContext) as IAppContext;
    const [activeTab, setActiveTab] = useState<'preparing' | 'delivering' | 'completed'>('delivering');

    const deliveryOrders = useMemo(() => orders.filter(o => o.orderType === 'delivery'), [orders]);

    const preparingOrders = deliveryOrders.filter(o => o.status === 'paid' || o.status === 'preparing');
    const outForDeliveryOrders = deliveryOrders.filter(o => o.status === 'ready' || o.status === 'delivering');
    
    const completedOrders = useMemo(() => 
        historicalOrders.filter(o => o.orderType === 'delivery' && o.status === 'completed'),
        [historicalOrders]
    );

    const updateOrderStatus = (orderId: string, status: 'delivering' | 'completed') => {
        if (status === 'completed') {
            finalizeOrder(orderId, 'completed');
        } else {
            setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
        }
    };

    const TabButton: React.FC<{ tab: typeof activeTab, label: string, count: number, icon: React.ReactNode }> = ({ tab, label, count, icon }) => (
        <button
          onClick={() => setActiveTab(tab)}
          className={`px-4 py-3 font-bold rounded-t-lg transition-colors text-sm md:text-base border-b-4 flex items-center gap-2 ${
            activeTab === tab 
            ? 'text-brand-dark border-brand-dark' 
            : 'text-gray-500 hover:text-brand-dark border-transparent hover:border-gray-300'
          }`}
        >
          {icon} {label} <span className="bg-gray-200 text-gray-700 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{count}</span>
        </button>
    );

    const OrderCard: React.FC<{order: Order}> = ({order}) => (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200/80 p-6 flex flex-col">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-serif font-bold text-brand-dark">Đơn #{order.id}</h3>
                    <p className="text-brand-text font-semibold">{order.customerInfo?.name}</p>
                    <p className="text-sm text-gray-600">{order.customerInfo?.address}</p>
                     {order.customerInfo?.phone && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-blue-600 font-semibold">
                            <Phone size={14}/>
                            <span>{order.customerInfo.phone}</span>
                        </div>
                    )}
                </div>
                <span className={`px-3 py-1 text-xs font-bold rounded-full capitalize ${
                    order.status === 'ready' ? 'bg-green-100 text-green-800' : 
                    order.status === 'delivering' ? 'bg-purple-100 text-purple-800' :
                    order.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                }`}>
                    {order.status === 'ready' ? 'Sẵn sàng' : order.status === 'delivering' ? 'Đang giao' : 'Hoàn thành'}
                </span>
            </div>
            <div className="border-t border-b py-3 my-2 flex-grow">
                <ul className="space-y-2">
                    {order.items.map(item => (
                        <li key={item.menuItemId} className="flex justify-between">
                            <span>{item.name}</span>
                            <span className="font-semibold">x{item.quantity}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="mt-4">
                {order.status === 'ready' && (
                    <button
                        onClick={() => updateOrderStatus(order.id, 'delivering')}
                        className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg shadow hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                    >
                       <Truck size={18}/> Bắt đầu giao hàng
                    </button>
                )}
                {order.status === 'delivering' && (
                    <button
                        onClick={() => updateOrderStatus(order.id, 'completed')}
                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg shadow hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                    >
                        <CheckCircle size={18}/> Đánh dấu đã hoàn thành
                    </button>
                )}
                 {order.status === 'completed' && (
                    <div className="w-full bg-green-100 text-green-800 font-bold py-3 rounded-lg flex items-center justify-center gap-2">
                        <CheckCircle size={18}/> Đã giao thành công
                    </div>
                )}
            </div>
        </div>
    );

    const renderOrders = (orderList: Order[]) => (
        orderList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-6">
                {orderList.sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map(order => (
                    <OrderCard key={order.id} order={order} />
                ))}
            </div>
        ) : (
            <div className="col-span-full text-center py-20">
                <h2 className="text-3xl font-serif text-gray-500">Không có đơn hàng nào trong mục này.</h2>
            </div>
        )
    )

    return (
        <div className="min-h-screen bg-brand-light/80">
            <Header role="delivery" title="Đơn hàng Giao đi" />
            <main className="container mx-auto p-4 lg:p-8">
                <nav className="border-b-2 border-gray-200 -mb-px flex flex-wrap">
                    <TabButton tab="preparing" label="Đang chuẩn bị" count={preparingOrders.length} icon={<Package size={18}/>} />
                    <TabButton tab="delivering" label="Cần giao" count={outForDeliveryOrders.length} icon={<Truck size={18}/>} />
                    <TabButton tab="completed" label="Đã hoàn thành" count={completedOrders.length} icon={<CheckCircle size={18}/>} />
                </nav>

                {activeTab === 'preparing' && renderOrders(preparingOrders)}
                {activeTab === 'delivering' && renderOrders(outForDeliveryOrders)}
                {activeTab === 'completed' && renderOrders(completedOrders)}
            </main>
        </div>
    );
};

export default DeliveryView;