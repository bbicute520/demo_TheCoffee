import React, { useState, useContext } from 'react';
import { AppContext } from '../../App';
import { Staff, IAppContext } from '../../types';
import Modal from '../../components/Modal';

const StaffManagement: React.FC = () => {
  const { staff, setStaff } = useContext(AppContext) as IAppContext;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<Staff> | null>(null);

  const openModal = (item?: Staff) => {
    setCurrentItem(item || { id: `s${Date.now()}`, name: '', role: 'Cashier' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentItem(null);
  };

  const handleSave = () => {
    if (!currentItem || !currentItem.name) {
      alert('Vui lòng nhập tên nhân viên.');
      return;
    }

    const isNew = !staff.some(item => item.id === currentItem.id);
    if (!isNew) {
      setStaff(staff.map(item => item.id === currentItem.id ? (currentItem as Staff) : item));
    } else {
      setStaff([...staff, currentItem as Staff]);
    }
    closeModal();
  };
  
  const handleDelete = (id: string) => {
      if(window.confirm('Bạn có chắc muốn xóa nhân viên này không?')) {
          setStaff(staff.filter(item => item.id !== id));
      }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCurrentItem(prev => ({ ...prev!, [name]: value }));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200/80">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-serif font-bold text-brand-dark">Quản lý Nhân viên</h2>
        <button onClick={() => openModal()} className="bg-green-600 text-white font-bold py-2 px-5 rounded-lg shadow hover:bg-green-700 transition-all">Thêm nhân viên mới</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b-2 border-brand-dark/20">
            <tr>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Tên</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Vai trò</th>
              <th className="p-4 text-sm font-bold uppercase text-gray-500">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {staff.map(item => (
              <tr key={item.id} className="border-b border-gray-200/80 hover:bg-brand-light/50">
                <td className="p-4 font-medium">{item.name}</td>
                <td className="p-4">{item.role}</td>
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
          title={!staff.some(i => i.id === currentItem.id) ? 'Thêm Nhân viên' : 'Sửa Nhân viên'}
        >
            <div className="space-y-4">
                <input type="text" name="name" placeholder="Tên" value={currentItem.name} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300" required/>
                <select name="role" value={currentItem.role} onChange={handleChange} className="w-full p-2 border rounded-md border-gray-300 bg-white" required>
                    <option>Cashier</option>
                    <option>Manager</option>
                    <option>Barista</option>
                    <option>Delivery</option>
                </select>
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

export default StaffManagement;