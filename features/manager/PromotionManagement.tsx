import React, { useState, useContext } from 'react';
import { AppContext } from '../../App';
import { Promotion, IAppContext } from '../../types';
import Modal from '../../components/Modal';

const PromotionManagement: React.FC = () => {
  const { promotions, setPromotions } = useContext(AppContext) as IAppContext;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPromo, setCurrentPromo] = useState<Partial<Promotion> | null>(null);

  const openModal = (promo?: Promotion) => {
    setCurrentPromo(promo || { id: `p${Date.now()}`, code: '', discountPercentage: 10, isActive: true, minimumSpend: 0 });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentPromo(null);
  };

  const handleSave = () => {
    if (!currentPromo || !currentPromo.code || !currentPromo.discountPercentage || currentPromo.discountPercentage <= 0 || currentPromo.discountPercentage > 100) {
      alert('Vui lòng điền đúng và đủ thông tin.');
      return;
    }
    
    const promoToSave = {
        ...currentPromo,
        code: currentPromo.code!.toUpperCase(),
    } as Promotion;

    const existing = promotions.find(p => p.id === promoToSave.id);
    if (existing) {
      setPromotions(promotions.map(p => p.id === promoToSave.id ? promoToSave : p));
    } else {
      setPromotions([...promotions, promoToSave]);
    }
    closeModal();
  };

  const toggleStatus = (id: string) => {
      setPromotions(promotions.map(p => p.id === id ? {...p, isActive: !p.isActive } : p));
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Bạn có chắc muốn xóa khuyến mãi này không?')) {
        setPromotions(promotions.filter(p => p.id !== id));
    }
  }
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setCurrentPromo(prev => ({ ...prev!, [name]: type === 'checkbox' ? checked : parseInt(value) }));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200/80">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-serif font-bold text-brand-dark">Quản lý Khuyến mãi</h2>
        <button onClick={() => openModal()} className="bg-green-600 text-white font-bold py-2 px-5 rounded-lg shadow hover:bg-green-700 transition-all">Thêm khuyến mãi mới</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b-2 border-brand-dark/20">
            <tr>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Mã</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Giảm giá</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Tối thiểu</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Trạng thái</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {promotions.map(promo => (
              <tr key={promo.id} className="border-b border-gray-200/80 hover:bg-brand-light/50">
                <td className="p-4 font-medium">{promo.code}</td>
                <td className="p-4">{promo.discountPercentage}%</td>
                <td className="p-4">{promo.minimumSpend.toFixed(2)}đ</td>
                <td className="p-4">
                  <span onClick={() => toggleStatus(promo.id)} className={`cursor-pointer px-2 py-1 text-xs font-semibold rounded-full ${promo.isActive ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                    {promo.isActive ? 'Kích hoạt' : 'Vô hiệu'}
                  </span>
                </td>
                <td className="p-4 space-x-4">
                  <button onClick={() => openModal(promo)} className="font-bold text-blue-600 hover:underline">Sửa</button>
                  <button onClick={() => handleDelete(promo.id)} className="font-bold text-red-600 hover:underline">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {currentPromo && (
        <Modal 
          isOpen={isModalOpen}
          onClose={closeModal}
          title={!promotions.some(p => p.id === currentPromo.id) ? 'Thêm Khuyến mãi' : 'Sửa Khuyến mãi'}
        >
          <div className="space-y-4">
              <input type="text" name="code" placeholder="Mã khuyến mãi" value={currentPromo.code} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300 uppercase" required/>
              <input type="number" name="discountPercentage" placeholder="Giảm giá %" value={currentPromo.discountPercentage} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300" min="1" max="100" required/>
              <input type="number" name="minimumSpend" placeholder="Chi tiêu tối thiểu" value={currentPromo.minimumSpend} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300" min="0" required/>
              <label className="flex items-center space-x-2">
                  <input type="checkbox" name="isActive" checked={currentPromo.isActive} onChange={handleChange} className="h-5 w-5"/>
                  <span>Kích hoạt</span>
              </label>
          </div>
          <div className="flex justify-end space-x-4 mt-6">
               <button onClick={closeModal} className="bg-gray-300 px-4 py-2 rounded-lg font-semibold">Hủy</button>
              <button onClick={handleSave} className="bg-brand-dark text-white px-4 py-2 rounded-lg font-semibold">Lưu</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default PromotionManagement;