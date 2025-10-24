import React, { useState, createContext } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { initialMenuItems, initialPromotions, initialStaff } from './data/initialData';
import { Role, MenuItem, Promotion, Staff, Order, Feedback, IAppContext, ShiftState } from './types';
import { ROLES, LOCAL_STORAGE_KEYS } from './constants';

import CustomerView from './features/customer/CustomerView';
import CashierView from './features/cashier/CashierView';
import BaristaView from './features/barista/BaristaView';
import ManagerView from './features/manager/ManagerView';
import DeliveryView from './features/delivery/DeliveryView';

export const AppContext = createContext<Partial<IAppContext>>({});

const App: React.FC = () => {
  const [role, setRole] = useLocalStorage<Role>(LOCAL_STORAGE_KEYS.ROLE, null);
  const [menuItems, setMenuItems] = useLocalStorage<MenuItem[]>(LOCAL_STORAGE_KEYS.MENU_ITEMS, initialMenuItems);
  const [promotions, setPromotions] = useLocalStorage<Promotion[]>(LOCAL_STORAGE_KEYS.PROMOTIONS, initialPromotions);
  const [staff, setStaff] = useLocalStorage<Staff[]>(LOCAL_STORAGE_KEYS.STAFF, initialStaff);
  const [orders, setOrders] = useLocalStorage<Order[]>(LOCAL_STORAGE_KEYS.ACTIVE_ORDERS, []);
  const [feedback, setFeedback] = useLocalStorage<Feedback[]>(LOCAL_STORAGE_KEYS.FEEDBACK, []);
  const [cashDrawerAmount, setCashDrawerAmount] = useLocalStorage<number>(LOCAL_STORAGE_KEYS.CASH_DRAWER, 500);
  
  // New state for historical data, order counter and shift state
  const [historicalOrders, setHistoricalOrders] = useLocalStorage<Order[]>(LOCAL_STORAGE_KEYS.HISTORICAL_ORDERS, []);
  const [orderCounter, setOrderCounter] = useLocalStorage<number>(LOCAL_STORAGE_KEYS.ORDER_COUNTER, 1001);
  const [shiftState, setShiftState] = useLocalStorage<ShiftState>(LOCAL_STORAGE_KEYS.SHIFT_STATE, { isActive: false, startTime: null, initialCash: 0 });


  const generateOrderId = () => {
    const newId = `TC-${orderCounter}`;
    setOrderCounter(prev => prev + 1);
    return newId;
  };

  const finalizeOrder = (orderId: string, finalStatus: 'completed' | 'cancelled') => {
    setOrders(prevActiveOrders => {
      const orderToMove = prevActiveOrders.find(o => o.id === orderId);
      if (orderToMove) {
        setHistoricalOrders(prevHistorical => [...prevHistorical, { ...orderToMove, status: finalStatus }]);
      }
      return prevActiveOrders.filter(o => o.id !== orderId);
    });
  };


  const renderViewForRole = () => {
    switch (role) {
      case 'customer': return <CustomerView />;
      case 'cashier': return <CashierView />;
      case 'barista': return <BaristaView />;
      case 'manager': return <ManagerView />;
      case 'delivery': return <DeliveryView />;
      default: return <RoleSelectionScreen />;
    }
  };

  const RoleSelectionScreen = () => (
    <div className="min-h-screen bg-brand-light flex flex-col justify-center items-center p-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl lg:text-6xl font-serif font-bold text-brand-dark mb-2">The Coffee</h1>
        <p className="text-xl text-brand-text">Vui lòng chọn vai trò của bạn để bắt đầu</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full">
        {ROLES.map(r => (
          <button
            key={r.id}
            onClick={() => setRole(r.id)}
            className="bg-white/60 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-brand-dark/10 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 text-left flex flex-col items-start group"
          >
            <h2 className="text-3xl font-serif font-bold text-brand-dark capitalize mb-2 group-hover:text-brand-DEFAULT transition-colors">{r.name}</h2>
            <p className="text-brand-text/80 flex-grow mb-4">{r.description}</p>
            <span className="font-bold text-brand-DEFAULT group-hover:translate-x-2 transition-transform duration-300">Bắt đầu →</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <AppContext.Provider value={{ 
        role, setRole, 
        menuItems, setMenuItems, 
        promotions, setPromotions, 
        staff, setStaff, 
        orders, setOrders, 
        feedback, setFeedback, 
        cashDrawerAmount, setCashDrawerAmount,
        historicalOrders, setHistoricalOrders,
        generateOrderId, finalizeOrder,
        shiftState, setShiftState
    }}>
      <div className="bg-brand-light min-h-screen font-sans text-brand-text">
        {renderViewForRole()}
      </div>
    </AppContext.Provider>
  );
};

export default App;