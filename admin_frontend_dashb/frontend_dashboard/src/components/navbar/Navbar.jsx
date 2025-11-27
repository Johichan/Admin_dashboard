// src/components/Navbar.jsx
import { Home, BarChart, Users, LogOut, User, ChevronDown, BookText } from "lucide-react";
import { useState } from "react";

export default function Navbar({ email, role, onLogout, onSelectMenu }) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showContentDropdown, setShowContentDropdown] = useState(false);
  const initial = email.charAt(0).toUpperCase();

  const handleLogout = () => {
    setShowUserDropdown(false);
    onLogout();
  };

  const handleContentMenuClick = () => {
    setShowContentDropdown(!showContentDropdown);
  };

  const handleSelectContentMenu = (contentType = null) => {
    setShowContentDropdown(false);
    onSelectMenu("content-management", contentType);
  };

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="text-lg font-semibold text-gray-900">Dashboard</span>
            </div>

            <nav className="hidden md:flex space-x-6">
              <button
                onClick={() => onSelectMenu("dashboard")}
                className="flex items-center space-x-2 text-blue-600 font-medium hover:text-blue-700 transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>

              <button
                onClick={() => onSelectMenu("analytics")}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <BarChart className="w-4 h-4" />
                <span>Analytics</span>
              </button>

              {/* Content Management with dropdown */}
              <div className="relative">
                <button
                  onClick={handleContentMenuClick}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <BookText className="w-4 h-4" />
                  <span>Content Management</span>
                  <ChevronDown 
                    size={14} 
                    className={`text-gray-400 ml-1 transition-transform ${showContentDropdown ? 'rotate-180' : ''}`}
                  />
                </button>
                
                {/* Content Management Dropdown */}
                {showContentDropdown && (
                  <div className="absolute left-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <button
                      onClick={() => handleSelectContentMenu()}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      All Content
                    </button>
                    <hr className="my-1" />
                    <button
                      onClick={() => handleSelectContentMenu("affirmations")}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Affirmations
                    </button>
                    <button
                      onClick={() => handleSelectContentMenu("gratitudes")}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Gratitudes
                    </button>
                    <button
                      onClick={() => handleSelectContentMenu("manifestations")}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Manifestations
                    </button>
                    <button
                      onClick={() => handleSelectContentMenu("breathing")}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Breathing
                    </button>
                    <button
                      onClick={() => handleSelectContentMenu("frequency")}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Frequency
                    </button>
                    <button
                      onClick={() => handleSelectContentMenu("journaling")}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Journaling
                    </button>
                    <button
                      onClick={() => handleSelectContentMenu("meditation")}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Meditation
                    </button>
                  </div>
                )}
              </div>

              {/* Show User Management only if admin or superadmin */}
              {(role === "admin" || role === "superadmin") && (
                <button
                  onClick={() => onSelectMenu("user-management")}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <Users className="w-4 h-4" />
                  <span>User Management</span>
                </button>
              )}
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 hidden sm:inline">Welcome!</span>
            <span className="text-sm font-medium text-gray-900 hidden sm:inline">{email}</span>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">{initial}</span>
                </div>
                <ChevronDown 
                  size={16} 
                  className={`text-gray-400 transition-transform ${showUserDropdown ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Dropdown Menu */}
              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                  {/* User Info Section */}
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">Signed in as</p>
                    <p className="text-sm text-gray-600 truncate">{email}</p>
                    <p className="text-xs text-blue-600 font-medium mt-1 capitalize">{role} User</p>
                  </div>
                  
                  {/* Profile Option */}
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      // Add profile functionality here if needed
                    }}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <User size={16} />
                    <span>Profile Settings</span>
                  </button>
                  
                  <hr className="my-1" />
                  
                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200">
          <div className="px-4 py-3 space-y-1">
            <button
              onClick={() => onSelectMenu("dashboard")}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <Home size={16} />
              <span>Home</span>
            </button>

            <button
              onClick={() => onSelectMenu("analytics")}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <BarChart size={16} />
              <span>Analytics</span>
            </button>

            {/* Content Management on mobile */}
            <button
              onClick={() => onSelectMenu("content-management")}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <BookText size={16} />
              <span>Content Management</span>
            </button>

            {(role === "admin" || role === "superadmin") && (
              <button
                onClick={() => onSelectMenu("user-management")}
                className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <Users size={16} />
                <span>User Management</span>
              </button>
            )}

            {/* Mobile Logout */}
            <button
              onClick={onLogout}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(showUserDropdown || showContentDropdown) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setShowUserDropdown(false);
            setShowContentDropdown(false);
          }}
        />
      )}
    </header>
  );
}