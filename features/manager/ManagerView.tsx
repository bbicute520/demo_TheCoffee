import React, { useState } from 'react';
import Header from '../../components/Header';
import Dashboard from './Dashboard';
import MenuManagement from './MenuManagement';
import PromotionManagement from './PromotionManagement';
import StaffManagement from './StaffManagement';
import OrderManagement from './OrderManagement';
import FeedbackView from './FeedbackView';

type ManagerTab = 'dashboard' | 'menu' | 'promotions' | 'staff' | 'orders' | 'feedback';

const ManagerView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ManagerTab>('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'menu': return <MenuManagement />;
      case 'promotions': return <PromotionManagement />;
      case 'staff': return <StaffManagement />;
      case 'orders': return <OrderManagement />;
      case 'feedback': return <FeedbackView />;
      default: return <Dashboard />;
    }
  };

  const TabButton: React.FC<{ tab: ManagerTab; label: string }> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-4 py-3 font-bold rounded-t-lg transition-colors text-sm md:text-base border-b-4 ${
        activeTab === tab 
        ? 'text-brand-dark border-brand-dark' 
        : 'text-gray-500 hover:text-brand-dark border-transparent hover:border-gray-300'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-brand-light/80">
      <Header role="manager" title="Bảng điều khiển" />
      <div className="container mx-auto p-4 lg:p-8">
        <nav className="border-b-2 border-gray-200 -mb-px flex flex-wrap">
          <TabButton tab="dashboard" label="Tổng quan" />
          <TabButton tab="menu" label="Thực đơn" />
          <TabButton tab="promotions" label="Khuyến mãi" />
          <TabButton tab="staff" label="Nhân viên" />
          <TabButton tab="orders" label="Tất cả đơn hàng" />
          <TabButton tab="feedback" label="Phản hồi" />
        </nav>
        <div className="mt-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default ManagerView;