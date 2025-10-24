import React, { useContext } from 'react';
import { AppContext } from '../../App';
import { IAppContext, OrderStatus } from '../../types';

const OrderManagement: React.FC = () => {
    const { orders, historicalOrders, finalizeOrder } = useContext(AppContext) as IAppContext;

    const allOrders = [...orders, ...historicalOrders];

    const getStatusBadge = (status: OrderStatus) => {
        const baseClasses = "px-3 py-1 text-xs font-bold rounded-full capitalize";
        switch (status) {
            case 'pending': return `${baseClasses} bg-gray-200 text-gray-800`;
            case 'paid': return `${baseClasses} bg-blue-200 text-blue-800`;
            case 'preparing': return `${baseClasses} bg-yellow-200 text-yellow-800`;
            case 'ready': return `${baseClasses} bg-teal-200 text-teal-800`;
            case 'delivering': return `${baseClasses} bg-purple-200 text-purple-800`;
            case 'completed': return `${baseClasses} bg-green-200 text-green-800`;
            case 'cancelled': return `${baseClasses} bg-red-200 text-red-800`;
            default: return `${baseClasses} bg-gray-200 text-gray-800`;
        }
    };
    
    const getStatusLabel = (status: OrderStatus) => {
        const statusMap: Record<OrderStatus, string> = {
            pending: "Chờ thanh toán",
            paid: "Đã thanh toán",
            preparing: "Đang chuẩn bị",
            ready: "Sẵn sàng",
            delivering: "Đang giao",
            completed: "Hoàn thành",
            cancelled: "Đã hủy",
        };
        return statusMap[status] || status;
    }

    const handleCancelOrder = (orderId: string) => {
        if (window.confirm('Bạn có chắc muốn hủy đơn hàng này không?')) {
            finalizeOrder(orderId, 'cancelled');
        }
    }

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200/80">
            <h2 className="text-3xl font-serif font-bold text-brand-dark mb-6">Tất cả Đơn hàng</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-brand-dark/20">
                        <tr>
                            <th className="p-4 text-sm font-bold uppercase text-gray-500 tracking-wider">Mã Đơn</th>
                            <th className="p-4 text-sm font-bold uppercase text-gray-500 tracking-wider">Ngày</th>
                            <th className="p-4 text-sm font-bold uppercase text-gray-500 tracking-wider">Khách hàng</th>
                            <th className="p-4 text-sm font-bold uppercase text-gray-500 tracking-wider">Tổng cộng</th>
                            <th className="p-4 text-sm font-bold uppercase text-gray-500 tracking-wider">Loại</th>
                            <th className="p-4 text-sm font-bold uppercase text-gray-500 tracking-wider">Trạng thái</th>
                            <th className="p-4 text-sm font-bold uppercase text-gray-500 tracking-wider">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {allOrders.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(order => (
                            <tr key={order.id} className="border-b border-gray-200/80 hover:bg-brand-light/50">
                                <td className="p-4 font-medium font-mono text-sm">{order.id}</td>
                                <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                                <td className="p-4">{order.customerInfo?.name || 'N/A'}</td>
                                <td className="p-4 font-semibold">{order.finalTotal.toFixed(2)}đ</td>
                                <td className="p-4 capitalize">{order.orderType === 'delivery' ? 'Giao hàng' : 'Tại quầy'}</td>
                                <td className="p-4">
                                    <span className={getStatusBadge(order.status)}>
                                        {getStatusLabel(order.status)}
                                    </span>
                                </td>
                                <td className="p-4">
                                    {order.status !== 'completed' && order.status !== 'cancelled' && (
                                        <button onClick={() => handleCancelOrder(order.id)} className="font-bold text-red-600 hover:underline">Hủy đơn</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderManagement;