import React, { useState, useEffect } from "react";
import { getUserInfo } from '../../api/apis';
import { 
  Heart, Star, Sparkles, Wind, Radio, BookOpen, Sun, ChevronRight, 
  AlertCircle, Check, Shield, Lock 
} from "lucide-react";

import Affirmations from "./affirmation";
import Gratitudes from "./gratitude";
import Manifestations from "./manifestation";
import Meditation from "./meditation";
import Breathing from "./breathing";
import Frequency from "./frequency";

export default function ContentManagement() {
  const [activeSection, setActiveSection] = useState("affirmations");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // User role-based access control state
  const [userInfo, setUserInfo] = useState({
    username: "unknown",
    role: "user",
    can_create: false,
    can_edit: false,
    can_delete: false
  });

  // ✅ FIXED: Updated menu items with meditation component properly included
  const menuItems = [
    { id: "affirmations", title: "Affirmations", icon: <Heart className="w-5 h-5" />, component: Affirmations },
    { id: "gratitudes", title: "Gratitudes", icon: <Star className="w-5 h-5" />, component: Gratitudes },
    { id: "manifestations", title: "Manifestations", icon: <Sparkles className="w-5 h-5" />, component: Manifestations },
    { id: "meditation", title: "Meditation", icon: <Sun className="w-5 h-5" />, component: Meditation }, // ✅ NOW ACTIVE
    { id: "breathing", title: "Breathing", icon: <Wind className="w-5 h-5" />, component: Breathing },
    { id: "frequency", title: "Frequency", icon: <Radio className="w-5 h-5" />, component: Frequency },
    { id: "journaling", title: "Journaling", icon: <BookOpen className="w-5 h-5" />, component: null },
  ];
    
  // Fetch user info on component mount
  useEffect(() => {
    fetchUserInfo();
  }, []);

  // Get current user's role and permissions
  const fetchUserInfo = async () => {
    try {
      const info = await getUserInfo();
      setUserInfo(info);
      console.log("✅ User info loaded:", info);
    } catch (error) {
      console.error("❌ Error fetching user info:", error);
      // Default to basic user with no permissions
      setUserInfo({
        username: "unknown",
        role: "user",
        can_create: false,
        can_edit: false,
        can_delete: false
      });
    }
  };

  // Clear messages after 3 seconds
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError("");
        setSuccessMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage]);

  // ✅ ADDED: Handle error messages from child components
  const handleError = (errorMessage) => {
    console.log("Setting error:", errorMessage);
    setError(errorMessage);
    setSuccessMessage(""); // Clear success message if there's an error
  };

  // ✅ ADDED: Handle success messages from child components
  const handleSuccess = (successMsg) => {
    console.log("Setting success:", successMsg);
    setSuccessMessage(successMsg);
    setError(""); // Clear error message if there's success
  };

  // Get the current active menu item
  const currentMenuItem = menuItems.find(item => item.id === activeSection);
  const ActiveComponent = currentMenuItem?.component;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header with User Role Info */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 p-3 rounded-lg">
                <BookOpen className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Content Management</h1>
                <p className="text-gray-600">Manage and organize your content</p>
              </div>
            </div>
            {/* User Role Badge */}
            <div className="flex items-center gap-2">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                userInfo.role === 'superadmin' ? 'bg-purple-100 text-purple-800' :
                userInfo.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                <Shield className="w-4 h-4" />
                {userInfo.username} ({userInfo.role})
              </div>
            </div>
          </div>
        </div>

        {/* Access Level Notice for non-admin users */}
        {!userInfo.can_create && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            You have read-only access. Content creation, editing, and deletion require Admin or SuperAdmin role.
          </div>
        )}

        {/* Error/Success Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
            <Check className="w-4 h-4" />
            {successMessage}
          </div>
        )}

        {/* Content Area */}
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 bg-white rounded-lg shadow-sm p-4 h-fit">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3 px-2">Content Types</h3>
            <div className="space-y-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                    activeSection === item.id ? "bg-indigo-50 text-indigo-700" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`${activeSection === item.id ? "text-indigo-600" : "text-gray-500"}`}>
                      {item.icon}
                    </div>
                    <span className="font-medium">{item.title}</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${activeSection === item.id ? "text-indigo-600" : "text-gray-400"}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 capitalize">{activeSection}</h2>

            {/* ✅ FIXED: Render the active component with ALL required props */}
            {ActiveComponent ? (
              <ActiveComponent 
                userInfo={userInfo} 
                onError={handleError} 
                onSuccess={handleSuccess}
              />
            ) : (
              <div className="text-center py-8 text-gray-500">
                Content management for {activeSection} coming soon...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}    