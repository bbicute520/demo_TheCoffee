import React, { useState, useContext, useMemo, useEffect } from 'react';
import { AppContext } from '../../App';
import { MenuItem, CartItem, Order, Promotion, IAppContext, Staff, OrderStatus } from '../../types';
import Header from '../../components/Header';
import Modal from '../../components/Modal';
import { X, Check, CreditCard, Banknote, Smartphone, FileText, AlertCircle } from 'lucide-react';

const CashierView: React.FC = () => {
    const { 
        menuItems, setMenuItems, 
        orders, setOrders, 
        promotions, 
        staff, 
        cashDrawerAmount, setCashDrawerAmount,
        generateOrderId, finalizeOrder, 
        historicalOrders,
        shiftState, setShiftState
    } = useContext(AppContext) as IAppContext;
    
    const [cart, setCart] = useState<CartItem[]>([]);
    const [customerName, setCustomerName] = useState('Khách tại quầy');
    const [activePromo, setActivePromo] = useState<Promotion | null>(null);
    const [promoCode, setPromoCode] = useState("");
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    const [isReportModalOpen, setReportModalOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash');
    const [cashReceived, setCashReceived] = useState(0);
    const [activeQueueTab, setActiveQueueTab] = useState<'preparing' | 'ready'>('preparing');
    const [activeCategory, setActiveCategory] = useState('Tất cả');
    const [outOfStockItems, setOutOfStockItems] = useState<string[]>([]);
    const [initialCashInput, setInitialCashInput] = useState(0);

    const cashierId = staff.find(s => s.role === 'Cashier')?.id || 's1';

    const categories = ['Tất cả', ...Array.from(new Set(menuItems.map(item => item.category)))];

    const filteredMenuItems = useMemo(() => {
        if (activeCategory === 'Tất cả') return menuItems;
        return menuItems.filter(item => item.category === activeCategory);
    }, [menuItems, activeCategory]);

    const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Auto re-validate promo on cart change
    useEffect(() => {
        if (activePromo && cartSubtotal < activePromo.minimumSpend) {
            setActivePromo(null);
            setPromoCode("");
            alert(`Khuyến mãi ${activePromo.code} đã bị hủy vì không đủ điều kiện chi tiêu tối thiểu.`);
        }
        setOutOfStockItems([]);
    }, [cart, activePromo, cartSubtotal]);


    const updateQuantity = (menuItemId: string, amount: number) => {
        const menuItem = menuItems.find(mi => mi.id === menuItemId);
        if (!menuItem) return;

        setCart(prev => {
            const existing = prev.find(ci => ci.menuItemId === menuItemId);
            const currentQuantity = existing?.quantity || 0;
            const newQuantity = currentQuantity + amount;

            if (amount > 0 && newQuantity > menuItem.stock) {
                alert(`Xin lỗi, chỉ còn ${menuItem.stock} sản phẩm "${menuItem.name}" trong kho.`);
                return prev; // Don't update cart
            }

            if (newQuantity > 0) {
                if (existing) return prev.map(item => item.menuItemId === menuItemId ? { ...item, quantity: newQuantity } : item);
                return [...prev, { menuItemId, name: menuItem.name, price: menuItem.price, quantity: 1, imageUrl: menuItem.imageUrl }];
            }
            return prev.filter(item => item.menuItemId !== menuItemId);
        });
    };

    const discountAmount = activePromo ? cartSubtotal * (activePromo.discountPercentage / 100) : 0;
    const finalTotal = cartSubtotal - discountAmount;

    const clearCart = () => {
        setCart([]);
        setActivePromo(null);
        setPromoCode("");
        setCustomerName('Khách tại quầy');
        setPaymentModalOpen(false);
        setCashReceived(0);
        setOutOfStockItems([]);
    };

    const handleCreateOrder = () => {
        if (cart.length === 0) return;
        
        // Final stock check
        const newMenuItems = JSON.parse(JSON.stringify(menuItems));
        const failedItems: string[] = [];
        cart.forEach(item => {
            const menuItem = newMenuItems.find(mi => mi.id === item.menuItemId);
            if (!menuItem || menuItem.stock < item.quantity) {
                failedItems.push(item.menuItemId);
            }
        });

        if (failedItems.length > 0) {
            setOutOfStockItems(failedItems);
            alert("Một vài món trong giỏ hàng đã hết hoặc không đủ số lượng. Vui lòng kiểm tra lại.");
            return;
        }

        // Deduct stock if all items are available
        cart.forEach(item => {
            const menuItem = newMenuItems.find(mi => mi.id === item.menuItemId);
            if (menuItem) {
                menuItem.stock -= item.quantity;
            }
        });

        const newOrder: Order = {
            id: generateOrderId(),
            items: cart,
            total: cartSubtotal,
            discount: discountAmount,
            finalTotal,
            status: 'paid',
            orderType: 'take-away',
            customerInfo: { name: customerName, address: 'Tại quầy' },
            createdAt: new Date().toISOString(),
            paymentMethod,
            createdByStaffId: cashierId,
        };

        setMenuItems(newMenuItems);
        setOrders(prev => [...prev, newOrder]);
        if(paymentMethod === 'cash') {
            setCashDrawerAmount(prev => prev + finalTotal);
        }
        clearCart();
    };

    const completeOrder = (orderId: string) => {
        finalizeOrder(orderId, 'completed');
    };

    const shiftReport = useMemo(() => {
        if (!shiftState.isActive || !shiftState.startTime) {
            return { totalOrders: 0, totalRevenue: 0, cashRevenue: 0, cardRevenue: 0, transferRevenue: 0 };
        }
        const shiftStartTime = new Date(shiftState.startTime);
        const reportOrders = [...orders, ...historicalOrders]
            .filter(o => o.status !== 'cancelled' && new Date(o.createdAt) >= shiftStartTime);
        
        const totalRevenue = reportOrders.reduce((sum, o) => sum + o.finalTotal, 0);
        const cashRevenue = reportOrders.filter(o => o.paymentMethod === 'cash').reduce((sum, o) => sum + o.finalTotal, 0);
        const cardRevenue = reportOrders.filter(o => o.paymentMethod === 'card').reduce((sum, o) => sum + o.finalTotal, 0);
        const transferRevenue = reportOrders.filter(o => o.paymentMethod === 'transfer').reduce((sum, o) => sum + o.finalTotal, 0);
        return {
            totalOrders: reportOrders.length,
            totalRevenue, cashRevenue, cardRevenue, transferRevenue,
        };
    }, [orders, historicalOrders, shiftState]);

    const startShift = () => {
        if (initialCashInput >= 0) {
            setShiftState({
                isActive: true,
                startTime: new Date().toISOString(),
                initialCash: initialCashInput
            });
            setCashDrawerAmount(initialCashInput);
        } else {
            alert("Vui lòng nhập số tiền mặt ban đầu hợp lệ.");
        }
    }

    const endShift = () => {
        setReportModalOpen(true);
        // Actual reset happens after viewing the report
    }

    const handleEndShiftAndReset = () => {
        setShiftState({ isActive: false, startTime: null, initialCash: 0 });
        setReportModalOpen(false);
    }

    const ordersForCurrentTab = useMemo(() => {
        const inStoreOrders = orders.filter(o => o.orderType === 'take-away' || !o.orderType);
        if (activeQueueTab === 'preparing') {
            return inStoreOrders.filter(o => o.status === 'paid' || o.status === 'preparing');
        }
        return inStoreOrders.filter(o => o.status === 'ready');
    }, [orders, activeQueueTab]);
    
    const getStatusBadge = (status: OrderStatus) => {
        switch(status) {
            case 'paid': return <span className="text-xs font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full">Mới</span>;
            case 'preparing': return <span className="text-xs font-bold text-yellow-800 bg-yellow-100 px-2 py-0.5 rounded-full">Đang làm</span>;
            default: return null;
        }
    }
    
    if (!shiftState.isActive) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50">
                <div className="bg-white p-10 rounded-lg shadow-xl w-full max-w-sm text-center">
                    <h3 className="text-3xl font-serif font-bold mb-4">Bắt đầu Ca làm việc</h3>
                    <p className="text-gray-600 mb-6">Nhập số tiền mặt có trong két để bắt đầu ca mới.</p>
                    <div className="space-y-4">
                        <input 
                            type="number" 
                            placeholder="Tiền mặt ban đầu" 
                            onChange={e => setInitialCashInput(parseFloat(e.target.value) || 0)} 
                            className="w-full p-3 border rounded-lg text-center text-xl font-bold" 
                            min="0"
                            required
                        />
                        <button onClick={startShift} className="w-full bg-green-600 text-white font-bold py-4 rounded-lg shadow-lg hover:bg-green-700 transition-all text-lg">Bắt đầu Ca</button>
                    </div>
                </div>
            </div>
        );
    }


    return (
        <div className="flex flex-col h-screen bg-brand-light font-sans">
            <Header role="cashier" title="Hệ thống POS" />
            <div className="px-4 pt-4 flex justify-end">
                 <button onClick={endShift} className="bg-red-500 text-white font-bold py-2 px-5 rounded-lg shadow-md hover:bg-red-600 transition-all flex items-center gap-2 border border-red-600">
                    <FileText size={18}/> Kết thúc Ca & Báo cáo
                </button>
            </div>
            <main className="grid grid-cols-12 flex-grow overflow-hidden gap-4 p-4 min-h-0">
                {/* Left Panel: Menu */}
                <div className="col-span-5 flex flex-col">
                     <div className="mb-4 overflow-x-auto pb-2 -mx-2 px-2">
                        <div className="flex space-x-2">
                            {categories.map(category => (
                                <button key={category} onClick={() => setActiveCategory(category)} className={`px-4 py-2 rounded-full font-bold text-sm transition-all duration-300 whitespace-nowrap ${activeCategory === category ? 'bg-brand-dark text-white shadow-sm' : 'bg-white text-brand-text hover:bg-brand-dark/10'}`}>
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>
                     <div className="flex-grow overflow-y-auto pr-2">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {filteredMenuItems.map(item => (
                                <button key={item.id} onClick={() => updateQuantity(item.id, 1)} className="bg-white rounded-xl shadow-md border p-3 text-center hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col justify-between aspect-square relative" disabled={item.stock <= 0}>
                                    <img src={item.imageUrl} alt={item.name} className="w-full h-20 object-cover rounded-lg"/>
                                    <p className="font-bold mt-2 text-sm text-brand-dark leading-tight flex-grow flex items-center justify-center">{item.name}</p>
                                    <p className="text-sm font-bold text-brand-DEFAULT">{item.price.toFixed(2)}đ</p>
                                    {item.stock <= 0 && <span className="absolute top-1 right-1 text-xs text-white bg-red-500 font-bold px-2 py-0.5 rounded-full">Hết</span>}
                                    {item.stock > 0 && item.stock <= 10 && <span className="absolute top-1 right-1 text-xs text-white bg-orange-500 font-bold px-2 py-0.5 rounded-full">Sắp hết</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Center Panel: Order */}
                <div className="col-span-4 bg-white border border-gray-200/80 rounded-2xl shadow-lg flex flex-col min-h-0">
                    <div className="p-5 border-b">
                        <h2 className="text-3xl font-serif font-bold text-brand-dark">Hóa đơn</h2>
                        <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2 border-b mt-2 bg-transparent text-lg" placeholder="Tên khách hàng"/>
                    </div>
                    
                    <div className="flex-grow overflow-y-auto p-5 space-y-3 min-h-0">
                        {cart.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">Vui lòng chọn món.</p>
                        ) : cart.map(item => {
                            const isOutOfStock = outOfStockItems.includes(item.menuItemId);
                            return (
                                <div key={item.menuItemId} className={`flex items-center gap-4 text-sm p-2 rounded-lg ${isOutOfStock ? 'bg-red-100 ring-2 ring-red-400' : ''}`}>
                                    <img src={item.imageUrl} alt={item.name} className="w-14 h-14 object-cover rounded-lg border flex-shrink-0"/>
                                    <div className="flex-grow">
                                        <p className="font-bold text-base">{item.name}</p>
                                        <p className="text-gray-500">{item.price.toFixed(2)}đ</p>
                                        {isOutOfStock && <p className="text-xs font-bold text-red-600 flex items-center gap-1"><AlertCircle size={14}/> Hết hàng</p>}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => updateQuantity(item.menuItemId, -1)} className="font-bold w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">-</button>
                                        <span className="font-semibold w-6 text-center">{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.menuItemId, 1)} className="font-bold w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">+</button>
                                    </div>
                                    <p className="font-bold w-24 text-right text-base">{(item.price * item.quantity).toFixed(2)}đ</p>
                                </div>
                            )
                        })}
                    </div>

                    {cart.length > 0 && (
                        <div className="p-5 border-t bg-gray-50/50 space-y-3 rounded-b-2xl">
                             <select value={promoCode} onChange={(e) => {
                                const selectedPromo = promotions.find(p => p.id === e.target.value);
                                if (selectedPromo && cartSubtotal < selectedPromo.minimumSpend) {
                                    alert(`Đơn hàng phải có giá trị tối thiểu ${selectedPromo.minimumSpend.toFixed(2)}đ để áp dụng khuyến mãi này.`);
                                    setPromoCode("");
                                    setActivePromo(null);
                                } else {
                                    setActivePromo(selectedPromo || null);
                                    setPromoCode(e.target.value);
                                }
                            }} className="w-full p-3 border rounded-lg bg-white">
                                <option value="">Không có khuyến mãi</option>
                                {promotions.filter(p => p.isActive).map(p => <option key={p.id} value={p.id}>{p.code} (-{p.discountPercentage}%) - Tối thiểu {p.minimumSpend.toFixed(2)}đ</option>)}
                            </select>
                            
                            <div className="text-base space-y-1">
                                <p className="flex justify-between"><span>Tạm tính:</span> <span>{cartSubtotal.toFixed(2)}đ</span></p>
                                <p className="flex justify-between text-red-600"><span>Giảm giá:</span> <span>-{discountAmount.toFixed(2)}đ</span></p>
                                <p className="flex justify-between font-bold text-2xl border-t pt-2 mt-2"><span>Tổng cộng:</span> <span>{finalTotal.toFixed(2)}đ</span></p>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={clearCart} className="w-1/4 bg-red-100 text-red-600 font-bold py-3 rounded-lg hover:bg-red-200 flex items-center justify-center"><X/></button>
                                <button onClick={() => setPaymentModalOpen(true)} className="w-3/4 bg-brand-dark text-white font-bold py-3 rounded-lg text-lg shadow-lg hover:bg-brand-text">Thanh toán</button>
                            </div>
                        </div>
                    )}
                </div>
                
                {/* Right Panel: Queue */}
                <div className="col-span-3 flex flex-col">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-2xl font-serif font-bold text-brand-dark">Hàng đợi</h3>
                        <div className="flex border border-gray-200 rounded-lg p-0.5 bg-white shadow-sm">
                            {['preparing', 'ready'].map(status => (
                                <button key={status} onClick={() => setActiveQueueTab(status as any)}
                                    className={`px-3 py-1 text-sm font-bold rounded-md transition-all ${activeQueueTab === status ? 'bg-brand-dark/10 text-brand-dark shadow-inner' : 'text-gray-500'}`}>
                                    {status === 'preparing' ? 'Đang chuẩn bị' : 'Sẵn sàng'}
                                </button>
                            ))}
                        </div>
                    </div>
                     <div className="flex-grow overflow-y-auto space-y-3 pr-2 mt-2">
                        {ordersForCurrentTab.map(order => (
                             <div key={order.id} className="bg-white border rounded-lg p-3 shadow-md">
                                <div className="flex justify-between items-center">
                                    <p className="font-bold text-brand-dark">Đơn #{order.id}</p>
                                    <div className="flex items-center gap-2">
                                       {getStatusBadge(order.status)}
                                       <p className="text-sm font-semibold">{order.customerInfo?.name}</p>
                                    </div>
                                </div>
                                <ul className="text-xs my-2 list-disc list-inside text-gray-600">
                                    {order.items.map(i => <li key={i.menuItemId}>{i.quantity} x {i.name}</li>)}
                                </ul>
                                {order.status === 'ready' && <button onClick={() => completeOrder(order.id)} className="bg-green-500 text-white font-bold py-1 rounded-md w-full text-sm">Hoàn thành</button>}
                             </div>
                        ))}
                         {ordersForCurrentTab.length === 0 && <p className="text-center text-gray-400 pt-10">Không có đơn hàng nào.</p>}
                    </div>
                </div>
            </main>

            <Modal isOpen={isPaymentModalOpen} onClose={() => setPaymentModalOpen(false)} title="Thanh toán">
                <p className="text-4xl font-bold text-center my-4">{finalTotal.toFixed(2)}đ</p>
                <div className="grid grid-cols-3 gap-3 mb-4">
                    <button onClick={() => setPaymentMethod('cash')} className={`p-3 rounded-lg font-bold flex flex-col items-center justify-center border-2 ${paymentMethod === 'cash' ? 'bg-blue-100 border-blue-500 text-blue-700' : 'bg-gray-100 border-gray-200'}`}><Banknote/>Tiền mặt</button>
                    <button onClick={() => setPaymentMethod('card')} className={`p-3 rounded-lg font-bold flex flex-col items-center justify-center border-2 ${paymentMethod === 'card' ? 'bg-blue-100 border-blue-500 text-blue-700' : 'bg-gray-100 border-gray-200'}`}><CreditCard/>Thẻ</button>
                    <button onClick={() => setPaymentMethod('transfer')} className={`p-3 rounded-lg font-bold flex flex-col items-center justify-center border-2 ${paymentMethod === 'transfer' ? 'bg-blue-100 border-blue-500 text-blue-700' : 'bg-gray-100 border-gray-200'}`}><Smartphone/>Chuyển khoản</button>
                </div>
                {paymentMethod === 'cash' && (
                    <div className="space-y-2">
                        <input type="number" placeholder="Tiền khách đưa" onChange={e => setCashReceived(parseFloat(e.target.value) || 0)} className="w-full p-3 border rounded-lg" />
                        <p className="text-lg">Tiền thừa: <span className="font-bold">{(cashReceived > finalTotal ? cashReceived - finalTotal : 0).toFixed(2)}đ</span></p>
                    </div>
                )}
                <div className="flex justify-end space-x-4 mt-6">
                    <button onClick={() => setPaymentModalOpen(false)} className="bg-gray-300 px-6 py-3 rounded-lg font-semibold">Hủy</button>
                    <button onClick={handleCreateOrder} className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2"><Check/> Xác nhận</button>
                </div>
            </Modal>
            
            <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title="Báo cáo Cuối Ca">
                 <div className="space-y-2 text-lg">
                    <p className="flex justify-between"><span>Tiền mặt ban đầu:</span> <span className="font-bold">{shiftState.initialCash.toFixed(2)}đ</span></p>
                    <hr className="my-2"/>
                    <p className="flex justify-between"><span>Tổng đơn trong ca:</span> <span className="font-bold">{shiftReport.totalOrders}</span></p>
                    <p className="flex justify-between"><span>Tổng doanh thu ca:</span> <span className="font-bold">{shiftReport.totalRevenue.toFixed(2)}đ</span></p>
                    <hr className="my-2"/>
                    <p className="flex justify-between"><span>DT tiền mặt:</span> <span>{shiftReport.cashRevenue.toFixed(2)}đ</span></p>
                    <p className="flex justify-between"><span>DT thẻ:</span> <span>{shiftReport.cardRevenue.toFixed(2)}đ</span></p>
                    <p className="flex justify-between"><span>DT chuyển khoản:</span> <span>{shiftReport.transferRevenue.toFixed(2)}đ</span></p>
                    <hr className="my-2"/>
                    <p className="flex justify-between font-bold text-xl"><span>Tiền mặt trong két (Dự kiến):</span> <span>{(shiftState.initialCash + shiftReport.cashRevenue).toFixed(2)}đ</span></p>
                    <p className="flex justify-between font-bold text-xl text-green-600"><span>Tiền mặt thực tế:</span> <span>{cashDrawerAmount.toFixed(2)}đ</span></p>
                </div>
                 <div className="flex justify-end mt-6">
                    <button onClick={handleEndShiftAndReset} className="bg-brand-dark text-white px-6 py-3 rounded-lg font-semibold">Xác nhận & Kết thúc Ca</button>
                </div>
            </Modal>
        </div>
    );
};

export default CashierView;