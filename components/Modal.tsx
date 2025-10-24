import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-30 transition-opacity"
      onClick={onClose}
    >
      <div 
        className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md transform transition-transform scale-95"
        onClick={e => e.stopPropagation()} // Prevent modal from closing when clicking inside
      >
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-serif font-bold text-brand-dark">{title}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">&times;</button>
        </div>
        <div>
            {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;