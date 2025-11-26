import { Link, useLocation } from 'react-router-dom';
import { Clock, Home, User } from 'lucide-react';

function BottomNavigation() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-around items-center z-50">
      <Link
        to="/payment-history"
        className={`flex flex-col items-center ${isActive('/payment-history') ? 'text-blue-500' : 'text-gray-500'}`}
      >
        <Clock size={24} className={isActive('/payment-history') ? 'text-blue-500' : 'text-gray-500'} />
      </Link>
      <Link
        to="/home"
        className={`flex flex-col items-center ${isActive('/home') ? 'text-blue-500' : 'text-gray-500'}`}
      >
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isActive('/home') ? 'bg-blue-500' : 'bg-gray-200'}`}>
          <Home size={24} className={isActive('/home') ? 'text-white' : 'text-gray-500'} />
        </div>
      </Link>
      <Link
        to="/profile"
        className={`flex flex-col items-center ${isActive('/profile') ? 'text-blue-500' : 'text-gray-500'}`}
      >
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isActive('/profile') ? 'bg-blue-500' : 'bg-gray-200'}`}>
          <User size={24} className={isActive('/profile') ? 'text-white' : 'text-gray-500'} />
        </div>
      </Link>
    </div>
  );
}

export default BottomNavigation;

