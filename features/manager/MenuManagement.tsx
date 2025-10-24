import React, { useState, useContext } from 'react';
import { AppContext } from '../../App';
import { MenuItem, IAppContext } from '../../types';
import Modal from '../../components/Modal';

const MenuManagement: React.FC = () => {
  const { menuItems, setMenuItems } = useContext(AppContext) as IAppContext;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<MenuItem> | null>(null);

  const openModal = (item?: MenuItem) => {
    setCurrentItem(item || { id: `m${Date.now()}`, name: '', description: '', price: 0, category: 'Coffee', stock: 0, imageUrl: 'https://picsum.photos/400/300' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentItem(null);
  };

  const handleSave = () => {
    if (!currentItem || !currentItem.name || !currentItem.price || currentItem.price <= 0 || !currentItem.stock || currentItem.stock < 0) {
      alert('Vui lòng điền đúng và đủ thông tin.');
      return;
    }

    const isNew = !menuItems.some(item => item.id === currentItem.id);
    if (!isNew) {
      setMenuItems(menuItems.map(item => item.id === currentItem.id ? (currentItem as MenuItem) : item));
    } else {
      setMenuItems([...menuItems, currentItem as MenuItem]);
    }
    closeModal();
  };
  
  const handleDelete = (id: string) => {
      if(window.confirm('Bạn có chắc muốn xóa món này không?')) {
          setMenuItems(menuItems.filter(item => item.id !== id));
      }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCurrentItem(prev => ({ ...prev!, [name]: name === 'price' || name === 'stock' ? parseFloat(value) : value }));
  };


  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200/80">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-serif font-bold text-brand-dark">Quản lý Thực đơn</h2>
        <button onClick={() => openModal()} className="bg-green-600 text-white font-bold py-2 px-5 rounded-lg shadow hover:bg-green-700 transition-all">Thêm món mới</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b-2 border-brand-dark/20">
            <tr>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Tên</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Loại</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Giá</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Tồn kho</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {menuItems.map(item => (
              <tr key={item.id} className="border-b border-gray-200/80 hover:bg-brand-light/50">
                <td className="p-4 font-medium">{item.name}</td>
                <td className="p-4">{item.category}</td>
                <td className="p-4 font-semibold">${item.price.toFixed(2)}</td>
                <td className="p-4">{item.stock}</td>
                <td className="p-4 space-x-4">
                  <button onClick={() => openModal(item)} className="font-bold text-blue-600 hover:underline">Sửa</button>
                  <button onClick={() => handleDelete(item.id)} className="font-bold text-red-600 hover:underline">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {currentItem && (
        <Modal 
          isOpen={isModalOpen} 
          onClose={closeModal}
          title={!menuItems.some(i => i.id === currentItem.id) ? 'Thêm Món' : 'Sửa Món'}
        >
          <div className="space-y-4">
              <input type="text" name="name" placeholder="Tên món" value={currentItem.name} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300" required />
              <textarea name="description" placeholder="Mô tả" value={currentItem.description} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300" required/>
              <input type="number" name="price" placeholder="Giá" value={currentItem.price} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300" min="0.01" step="0.01" required/>
              <select name="category" value={currentItem.category} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300 bg-white" required>
                  <option>Coffee</option>
                  <option>Tea</option>
                  <option>Pastries</option>
                  <option>Sandwiches</option>
              </select>
              <input type="number" name="stock" placeholder="Tồn kho" value={currentItem.stock} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300" min="0" required/>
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

export default MenuManagement;