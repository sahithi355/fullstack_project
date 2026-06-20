import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User as UserIcon, LogOut, Package } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const userInfo = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;

  const logoutHandler = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <ShoppingBag className="h-8 w-8 text-emerald-400" />
            <Link to="/" className="text-white font-bold text-xl tracking-wider">
              E-COMMERCE
            </Link>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/products" className="text-slate-300 hover:text-white transition flex items-center gap-1 font-medium">
              <Package className="w-4 h-4" /> Products
            </Link>
            {userInfo ? (
              <>
                <Link to="/orders" className="text-slate-300 hover:text-white transition flex items-center gap-1 font-medium">
                  <UserIcon className="w-4 h-4" /> Orders
                </Link>
                <div className="flex items-center gap-4">
                  <span className="text-emerald-400 text-sm font-semibold bg-slate-800 px-3 py-1 rounded-full">
                    {userInfo.name}
                  </span>
                  <button 
                    onClick={logoutHandler}
                    className="text-slate-300 hover:text-red-400 transition flex items-center gap-1 font-medium"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-slate-300 hover:text-white transition font-medium">
                  Log in
                </Link>
                <Link to="/register" className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg transition font-medium shadow-md shadow-emerald-500/20">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
