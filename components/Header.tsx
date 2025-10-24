import React, { useContext } from 'react';
import { AppContext } from '../App';
// FIX: Import IAppContext to correctly type the context value.
import { Role, IAppContext } from '../types';

interface HeaderProps {
  role: Role;
  title: string;
}

const Header: React.FC<HeaderProps> = ({ role, title }) => {
  // FIX: Cast the context value to IAppContext to ensure setRole is available and correctly typed.
  const { setRole } = useContext(AppContext) as IAppContext;

  return (
    <header className="bg-white/80 backdrop-blur-md text-brand-dark p-4 shadow-sm sticky top-0 z-10 border-b border-brand-dark/10">
      <div className="container mx-auto flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-serif">{title}</h1>
          <p className="text-sm capitalize opacity-80 text-brand-text">Vai trò: {role}</p>
        </div>
        <button
          onClick={() => setRole(null)}
          className="bg-brand-dark text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-brand-text hover:shadow-lg transition-all duration-300"
        >
          Đổi vai trò
        </button>
      </div>
    </header>
  );
};

export default Header;
