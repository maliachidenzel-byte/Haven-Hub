import { Link } from 'react-router-dom';
import { Home as HomeIcon, Map as MapIcon, UserCircle, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, signIn, signOut } = useAuth();
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <nav className="bg-gray-950 border-b border-gray-800 sticky top-0 z-[9999]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2">
                <HomeIcon className="h-6 w-6 text-indigo-500" />
                <span className="font-bold text-xl text-gray-50 tracking-tight">Haven Hub</span>
              </Link>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-4">
              <Link to="/" className="text-gray-400 hover:text-indigo-400 font-medium transition-colors">
                Browse
              </Link>
              {user ? (
                <>
                  <Link to="/dashboard" className="text-gray-400 hover:text-indigo-400 font-medium transition-colors flex items-center gap-1">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <button 
                    onClick={signOut}
                    className="flex items-center gap-1 text-gray-400 hover:text-red-400 font-medium transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowRoleModal(true)}
                  className="flex items-center gap-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
                >
                  <UserCircle className="w-5 h-5" /> Sign In
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-400 hover:text-gray-50 transition-colors p-2 -mr-2"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-gray-900 border-b border-gray-800">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 flex flex-col">
              <Link 
                to="/" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-300 hover:text-indigo-400 px-3 py-2 rounded-md font-medium transition-colors"
              >
                Browse
              </Link>
              {user ? (
                <>
                  <Link 
                    to="/dashboard" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-gray-300 hover:text-indigo-400 px-3 py-2 rounded-md font-medium transition-colors flex items-center gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <button 
                    onClick={() => { signOut(); setIsMobileMenuOpen(false); }}
                    className="text-gray-300 hover:text-red-400 w-full text-left px-3 py-2 rounded-md font-medium transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <div className="px-3 py-2">
                  <button
                    onClick={() => { setShowRoleModal(true); setIsMobileMenuOpen(false); }}
                    className="w-full text-left bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2 justify-center"
                  >
                    <UserCircle className="w-5 h-5" /> Sign In
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {showRoleModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] backdrop-blur-sm p-4">
          <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4 text-center text-gray-50">Welcome to Haven Hub</h2>
            <p className="text-gray-400 text-center mb-6">Are you looking to rent a place, or list your property?</p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => { setShowRoleModal(false); signIn('tenant'); }}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition"
              >
                I'm a Tenant
              </button>
              <button
                onClick={() => { setShowRoleModal(false); signIn('landlord'); }}
                className="w-full bg-transparent border-2 border-indigo-500 text-indigo-400 py-3 rounded-lg font-bold hover:bg-gray-800 transition"
              >
                I'm a Landlord
              </button>
              <button onClick={() => setShowRoleModal(false)} className="mt-4 text-gray-500 hover:text-gray-300 hover:underline">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
