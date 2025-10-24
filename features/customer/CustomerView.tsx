import React, { useState, useContext, useMemo, useEffect } from 'react';
import { AppContext } from '../../App';
import { MenuItem, CartItem, Order, Feedback, IAppContext, OrderStatus, Promotion } from '../../types';
import Header from '../../components/Header';
import { Plus, Minus, ShoppingCart, Star, History, MessageSquare, CheckCircle, Package, Coffee, Truck, AlertCircle } from 'lucide-react';

const CustomerView: React.FC = () => {
  const { menuItems, setMenuItems, orders, setOrders, feedback, setFeedback, promotions, generateOrderId, historicalOrders } = useContext(AppContext) as IAppContext;
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [activeTab, setActiveTab] = useState<'cart' | 'history' | 'feedback'>('cart');
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [orderHistoryName, setOrderHistoryName] = useState('');
  const [filteredOrders, setFilteredOrders] = useState<{active: Order[], history: Order[]}>({active: [], history: []});
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [activePromo, setActivePromo] = useState<Promotion | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [outOfStockItems, setOutOfStockItems] = useState<string[]>([]);


  const [activeCategory, setActiveCategory] = useState('Tất cả');

  const banners = [
      "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?q=80&w=2070&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=2071&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1511920183276-5942b2b9e0a9?q=80&w=1887&auto=format&fit=crop"
  ];
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);
  
  // Track status changes for the last placed order
  useEffect(() => {
      if (lastPlacedOrder) {
          const interval = setInterval(() => {
              const activeOrder = orders.find(o => o.id === lastPlacedOrder.id);
              if (activeOrder && activeOrder.status !== lastPlacedOrder.status) {
                  setLastPlacedOrder(activeOrder);
              } else if (!activeOrder) { // It has been moved to historical
                  const historicalOrder = historicalOrders.find(o => o.id === lastPlacedOrder.id);
                  if(historicalOrder) {
                    setLastPlacedOrder(historicalOrder);
                    clearInterval(interval);
                  }
              }
          }, 2000); // Check for updates every 2 seconds
          return () => clearInterval(interval);
      }
  }, [lastPlacedOrder, orders, historicalOrders]);
  
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Auto re-validate promo on cart change
  useEffect(() => {
    if (activePromo) {
      if (cartSubtotal < activePromo.minimumSpend) {
        setActivePromo(null);
        setPromoCode("");
        alert(`Khuyến mãi ${activePromo.code} đã bị hủy vì không đủ điều kiện chi tiêu tối thiểu.`);
      }
    }
    // Clear out of stock items when cart changes
    setOutOfStockItems([]);
  }, [cart, activePromo, cartSubtotal]);


  const categories = ['Tất cả', ...Array.from(new Set(menuItems.map(item => item.category)))];

  const filteredMenuItems = useMemo(() => {
    if (activeCategory === 'Tất cả') return menuItems;
    return menuItems.filter(item => item.category === activeCategory);
  }, [menuItems, activeCategory]);

  const updateQuantity = (item: MenuItem, amount: number) => {
    setCart(prev => {
      const existing = prev.find(ci => ci.menuItemId === item.id);
      const currentQuantity = existing?.quantity || 0;
      const newQuantity = currentQuantity + amount;

      if (amount > 0) { // Only check when increasing
        const menuItem = menuItems.find(mi => mi.id === item.id);
        if (menuItem && newQuantity > menuItem.stock) {
          alert(`Xin lỗi, chỉ còn ${menuItem.stock} sản phẩm "${menuItem.name}" trong kho.`);
          return prev; // Don't update the cart
        }
      }

      if (newQuantity > 0) {
        if (existing) {
          return prev.map(ci => ci.menuItemId === item.id ? { ...ci, quantity: newQuantity } : ci);
        }
        return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1, imageUrl: item.imageUrl }];
      } else {
        return prev.filter(ci => ci.menuItemId !== item.id);
      }
    });
  };

  const discountAmount = activePromo ? cartSubtotal * (activePromo.discountPercentage / 100) : 0;
  const finalTotal = cartSubtotal - discountAmount;

  const placeOrder = () => {
    if (cart.length === 0 || !customerName.trim() || !customerAddress.trim() || !customerPhone.trim()) {
      alert("Vui lòng điền tên, địa chỉ, số điện thoại và thêm sản phẩm vào giỏ hàng.");
      return;
    }
    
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
      finalTotal: finalTotal,
      status: 'paid',
      orderType: 'delivery',
      customerInfo: {
        name: customerName,
        address: customerAddress,
        phone: customerPhone,
      },
      createdAt: new Date().toISOString(),
      paymentMethod: 'card', // Assume online orders are paid by card
    };

    setMenuItems(newMenuItems);
    setOrders(prev => [...prev, newOrder]);
    setCart([]);
    setActivePromo(null);
    setPromoCode("");
    setLastPlacedOrder(newOrder);
    setOrderHistoryName(customerName);
    findOrderHistory(customerName);
    setActiveTab('history');
  };
  
  const findOrderHistory = (name: string) => {
      if (!name.trim()) return;
      const lowerCaseName = name.toLowerCase();
      const allOrdersFromStorage = [...orders, ...historicalOrders];
      const allCustomerOrders = allOrdersFromStorage.filter(o => o.customerInfo?.name.toLowerCase().includes(lowerCaseName));
      const active = allCustomerOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
      const history = allCustomerOrders.filter(o => o.status === 'completed' || o.status === 'cancelled');
      setFilteredOrders({ active, history });
  };

  const submitFeedback = () => {
    if (feedbackRating === 0) {
      alert("Vui lòng chọn số sao đánh giá.");
      return;
    }
    const newFeedback: Feedback = {
      id: `f${Date.now()}`,
      rating: feedbackRating,
      comment: feedbackComment,
      createdAt: new Date().toISOString()
    };
    setFeedback(prev => [...prev, newFeedback]);
    setFeedbackRating(0);
    setFeedbackComment('');
    alert("Cảm ơn bạn đã gửi phản hồi!");
  };

  const renderStars = (currentRating: number, isInteractive: boolean = false) => (
    <div className="flex">
      {[1, 2, 3, 4, 5].map(star => (
        <Star key={star}
          className={`h-8 w-8 cursor-pointer transition-colors ${star <= currentRating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
          onClick={() => isInteractive && setFeedbackRating(star)} />
      ))}
    </div>
  );

  const OrderStatusTracker: React.FC<{ order: Order }> = ({ order }) => {
    const statuses: OrderStatus[] = ['paid', 'preparing', 'ready', 'delivering', 'completed'];
    const currentStatusIndex = statuses.indexOf(order.status);

    const statusInfo = {
        paid: { icon: <CheckCircle className="h-6 w-6" />, label: "Đã thanh toán" },
        preparing: { icon: <Coffee className="h-6 w-6" />, label: "Đang chuẩn bị" },
        ready: { icon: <Package className="h-6 w-6" />, label: "Sẵn sàng" },
        delivering: { icon: <Truck className="h-6 w-6" />, label: "Đang giao" },
        completed: { icon: <Star className="h-6 w-6" />, label: "Hoàn thành" },
    };

    return (
        <div className="bg-gray-50 p-4 rounded-lg border">
            <h4 className="font-bold text-lg mb-4">Trạng thái đơn #{order.id}</h4>
            <div className="flex items-center">
                {statuses.map((status, index) => (
                    <React.Fragment key={status}>
                        <div className="flex flex-col items-center">
                            <div className={`h-12 w-12 rounded-full flex items-center justify-center ${index <= currentStatusIndex ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                {statusInfo[status as keyof typeof statusInfo]?.icon}
                            </div>
                            <p className={`text-xs mt-1 font-semibold ${index <= currentStatusIndex ? 'text-green-600' : 'text-gray-500'}`}>
                                {statusInfo[status as keyof typeof statusInfo]?.label}
                            </p>
                        </div>
                        {index < statuses.length - 1 && (
                            <div className={`flex-1 h-1 mx-2 ${index < currentStatusIndex ? 'bg-green-500' : 'bg-gray-200'}`} />
                        )}
                    </React.Fragment>
                ))}
            </div>
        </div>
    );
  };


  return (
    <div className="min-h-screen bg-brand-light">
      <Header role="customer" title="The Coffee" />
      <main className="container mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="relative w-full h-64 md:h-80 rounded-2xl shadow-2xl overflow-hidden mb-8">
              <img src={banners[currentBanner]} className="w-full h-full object-cover transition-transform duration-1000 transform scale-105" alt="Coffee banner"/>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-0 left-0 p-8">
                  <h2 className="text-4xl md:text-5xl font-serif font-bold text-white leading-tight">Hương vị đánh thức <br/>mọi giác quan</h2>
              </div>
          </div>
          
           <div className="mb-6 overflow-x-auto pb-2 -mx-4 px-4">
              <div className="flex space-x-3">
                  {categories.map(category => (
                      <button key={category} onClick={() => setActiveCategory(category)} className={`px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 whitespace-nowrap ${activeCategory === category ? 'bg-brand-dark text-white shadow-md' : 'bg-white text-brand-text hover:bg-brand-dark/10'}`}>
                          {category}
                      </button>
                  ))}
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredMenuItems.map(item => {
              const cartItem = cart.find(ci => ci.menuItemId === item.id);
              return (
                <div key={item.id} className="bg-white rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden flex flex-col transition-shadow hover:shadow-xl">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-48 object-cover" />
                  <div className="p-5 flex flex-col flex-grow">
                    <h3 className="text-xl font-serif font-bold text-brand-dark">{item.name}</h3>
                    <p className="text-sm text-brand-text/80 my-2 flex-grow">{item.description}</p>
                    <div className="flex justify-between items-center mt-4">
                      <span className="text-2xl font-bold text-brand-dark">{item.price.toFixed(2)}đ</span>
                       {cartItem ? (
                           <div className="flex items-center gap-2">
                                <button onClick={() => updateQuantity(item, -1)} className="font-bold w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center transition-colors hover:bg-red-200"><Minus size={16}/></button>
                                <span className="font-bold text-lg w-6 text-center">{cartItem.quantity}</span>
                                <button onClick={() => updateQuantity(item, 1)} className="font-bold w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center transition-colors hover:bg-green-200"><Plus size={16}/></button>
                           </div>
                       ) : (
                           <button onClick={() => updateQuantity(item, 1)} className="bg-brand-dark text-white font-semibold py-2 px-4 rounded-lg shadow hover:bg-brand-text transition-all flex items-center gap-2" disabled={item.stock <= 0}>
                               {item.stock > 0 ? <><Plus size={16}/> Thêm</> : 'Hết hàng'}
                           </button>
                       )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:sticky lg:top-24 h-fit">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-6">
                <div className="flex border-b border-gray-200">
                    <button onClick={() => setActiveTab('cart')} className={`flex-1 pb-3 font-bold flex items-center justify-center gap-2 border-b-4 ${activeTab === 'cart' ? 'border-brand-dark text-brand-dark' : 'border-transparent text-gray-500'}`}>
                        <ShoppingCart/> Giỏ hàng <span className="bg-brand-DEFAULT text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
                    </button>
                    <button onClick={() => setActiveTab('history')} className={`flex-1 pb-3 font-bold flex items-center justify-center gap-2 border-b-4 ${activeTab === 'history' ? 'border-brand-dark text-brand-dark' : 'border-transparent text-gray-500'}`}>
                        <History/> Đơn của bạn
                    </button>
                    <button onClick={() => setActiveTab('feedback')} className={`flex-1 pb-3 font-bold flex items-center justify-center gap-2 border-b-4 ${activeTab === 'feedback' ? 'border-brand-dark text-brand-dark' : 'border-transparent text-gray-500'}`}>
                        <MessageSquare/> Gửi Feedback
                    </button>
                </div>
                
                <div className="mt-6">
                    {activeTab === 'cart' && (
                        <div>
                            {cart.length > 0 ? (
                                <>
                                    <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                        {cart.map(item => {
                                            const isOutOfStock = outOfStockItems.includes(item.menuItemId);
                                            return (
                                            <div key={item.menuItemId} className={`flex items-center gap-4 p-2 rounded-lg ${isOutOfStock ? 'bg-red-100 ring-2 ring-red-400' : ''}`}>
                                                <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-lg object-cover"/>
                                                <div className="flex-grow">
                                                    <p className="font-bold">{item.name}</p>
                                                    <p className="text-sm text-gray-500">{item.price.toFixed(2)}đ x {item.quantity}</p>
                                                     {isOutOfStock && <p className="text-xs font-bold text-red-600 flex items-center gap-1"><AlertCircle size={14}/> Hết hàng</p>}
                                                </div>
                                                <p className="font-bold text-lg">{(item.price * item.quantity).toFixed(2)}đ</p>
                                            </div>
                                        )})}
                                    </div>
                                    <div className="border-t mt-4 pt-4 space-y-3">
                                        <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Tên của bạn" className="w-full p-3 border rounded-lg border-gray-300" required/>
                                        <input type="text" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} placeholder="Địa chỉ giao hàng" className="w-full p-3 border rounded-lg border-gray-300" required/>
                                        <input type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Số điện thoại" className="w-full p-3 border rounded-lg border-gray-300" required/>
                                        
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
                                        }} className="w-full p-3 border rounded-lg bg-white border-gray-300">
                                            <option value="">Không có khuyến mãi</option>
                                            {promotions.filter(p => p.isActive).map(p => <option key={p.id} value={p.id}>{p.code} (-{p.discountPercentage}%) - Tối thiểu {p.minimumSpend.toFixed(2)}đ</option>)}
                                        </select>
                                        
                                        <div className="text-base space-y-1">
                                            <p className="flex justify-between"><span>Tạm tính:</span> <span>{cartSubtotal.toFixed(2)}đ</span></p>
                                            <p className="flex justify-between text-red-600"><span>Giảm giá:</span> <span>-{discountAmount.toFixed(2)}đ</span></p>
                                        </div>

                                        <div className="flex justify-between items-center text-xl font-bold border-t pt-2 mt-2">
                                            <span>Tổng cộng:</span>
                                            <span className="text-brand-dark">{finalTotal.toFixed(2)}đ</span>
                                        </div>
                                        <button onClick={placeOrder} className="w-full bg-brand-dark text-white font-bold py-4 rounded-lg shadow-lg hover:bg-brand-text transition-all">Đặt hàng Giao đi</button>
                                    </div>
                                </>
                            ) : (
                                <p className="text-center text-gray-500 py-10">Giỏ hàng của bạn đang trống.</p>
                            )}
                        </div>
                    )}
                    {activeTab === 'history' && (
                        <div className="space-y-4">
                            {lastPlacedOrder && lastPlacedOrder.status !== 'completed' && lastPlacedOrder.status !== 'cancelled' && <OrderStatusTracker order={lastPlacedOrder} />}
                            <div className="flex gap-2">
                                <input type="text" value={orderHistoryName} onChange={e => setOrderHistoryName(e.target.value)} placeholder="Nhập tên để tìm đơn hàng" className="w-full p-3 border rounded-lg border-gray-300"/>
                                <button onClick={() => findOrderHistory(orderHistoryName)} className="bg-brand-dark text-white px-4 rounded-lg font-bold">Tìm</button>
                            </div>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                               {filteredOrders.active.length > 0 && (
                                   <>
                                   <h4 className="font-bold mt-4">Đơn hàng hiện tại</h4>
                                   {filteredOrders.active.map(order => <OrderStatusTracker key={order.id} order={order} />)}
                                   </>
                               )}
                               {filteredOrders.history.length > 0 && (
                                   <>
                                   <h4 className="font-bold mt-4">Lịch sử đơn hàng</h4>
                                   {filteredOrders.history.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(order => (
                                       <div key={order.id} className="border p-3 rounded-lg bg-gray-50">
                                            <p className="font-bold">Đơn #{order.id}</p>
                                            <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                                            <p className="font-bold mt-2">{order.finalTotal.toFixed(2)}đ</p>
                                       </div>
                                   ))}
                                   </>
                               )}
                               {filteredOrders.active.length === 0 && filteredOrders.history.length === 0 && <p className="text-center text-gray-500 py-4">Không tìm thấy đơn hàng nào.</p>}
                            </div>
                        </div>
                    )}
                     {activeTab === 'feedback' && (
                         <div className="space-y-6">
                            <div>
                                <p className="font-semibold mb-2">Bạn đánh giá trải nghiệm này thế nào?</p>
                                {renderStars(feedbackRating, true)}
                            </div>
                            <textarea value={feedbackComment} onChange={(e) => setFeedbackComment(e.target.value)} placeholder="Hãy cho chúng tôi biết thêm..." className="w-full p-3 border rounded-lg border-gray-300 h-28"/>
                            <button onClick={submitFeedback} className="w-full bg-brand-dark text-white font-bold py-4 rounded-lg shadow-lg hover:bg-brand-text transition-all">Gửi phản hồi</button>
                         </div>
                     )}
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default CustomerView;