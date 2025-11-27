// src/components/CategoryDashboard.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Mail,
  MapPin,
  Hash,
  Users,
  Calendar,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Brain,
  Wind,
  BookOpen,
  MessageSquare,
  Home,
  Zap,
  User,
  Activity
} from "lucide-react";

const CATEGORY_CONFIG = {
  affirmations: {
    name: "Affirmations",
    icon: Sparkles,
    color: "bg-pink-50 border-pink-200 text-pink-700",
    gradient: "from-pink-500 to-rose-500",
    hasEngagement: true
  },
  meditations: {
    name: "Meditations", 
    icon: Brain,
    color: "bg-indigo-50 border-indigo-200 text-indigo-700",
    gradient: "from-indigo-500 to-purple-500",
    hasEngagement: true
  },
  gratitude: {
    name: "Gratitude",
    icon: Heart,
    color: "bg-yellow-50 border-yellow-200 text-yellow-700", 
    gradient: "from-yellow-500 to-orange-500",
    hasEngagement: true
  },
  breathing: {
    name: "Breathing",
    icon: Wind,
    color: "bg-blue-50 border-blue-200 text-blue-700",
    gradient: "from-blue-500 to-cyan-500",
    hasEngagement: true
  },
  journaling: {
    name: "Journaling",
    icon: BookOpen,
    color: "bg-green-50 border-green-200 text-green-700",
    gradient: "from-green-500 to-emerald-500",
    hasEngagement: false
  },
  manifestation: {
    name: "Manifestation",
    icon: Sparkles,
    color: "bg-purple-50 border-purple-200 text-purple-700",
    gradient: "from-purple-500 to-violet-500",
    hasEngagement: true
  },
  frequency: {
    name: "Frequency",
    icon: Zap,
    color: "bg-orange-50 border-orange-200 text-orange-700",
    gradient: "from-orange-500 to-red-500",
    hasEngagement: true
  },
  conversations: {
    name: "Conversations",
    icon: MessageSquare,
    color: "bg-gray-50 border-gray-200 text-gray-700",
    gradient: "from-gray-500 to-slate-500",
    hasEngagement: false
  }
};

export default function CategoryDashboard() {
  const { category, userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [categoryData, setCategoryData] = useState(null);
  const [userDetails, setUserDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.affirmations;
  const Icon = config.icon;

  const passedUserDetails = location.state?.userDetails || {};
  const fromPath = location.state?.from || "/dashboard";

  useEffect(() => {
    async function fetchCategoryData() {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(
          `http://localhost:8000/api/category-details/${category}/${userId}`,
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        setCategoryData(data);
        
        const combinedUserDetails = {
          email: passedUserDetails.email || data.user?.email || "",
          country: passedUserDetails.country || data.user?.country || "",
          age: passedUserDetails.age || data.user?.age || "",
          gender: passedUserDetails.gender || data.user?.gender || "",
        };
        setUserDetails(combinedUserDetails);
        
      } catch (err) {
        console.error("Failed to fetch category data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (category && userId) {
      fetchCategoryData();
    }
  }, [category, userId, passedUserDetails]);

  const formatTime = (sec) => {
    if (!sec || sec === 0) return "0s";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "Never";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleBack = () => {
    // Go back to the original source (e.g., /dashboard?view=Affirmation%20Users&mode=daily&date=2025-11-17)
    // instead of always going to UserActivityDashboard
    navigate(fromPath);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading {config.name} details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleBack}
            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!categoryData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Icon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No data available for this category</p>
        </div>
      </div>
    );
  }

  const userName = categoryData.user?.name || "User";
  const profileImage = categoryData.user?.profile_image || "";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER - Matching UserActivityDashboard Style */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5">
          
          {/* Desktop Layout */}
          <div className="hidden lg:flex items-center justify-between">
            <div className="flex items-center gap-5">
              <button 
                onClick={handleBack} 
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ArrowLeft className="w-6 h-6 text-gray-700" />
              </button>

              <div className="flex items-center gap-4">
                <div className="relative">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={userName}
                      className="w-14 h-14 rounded-full object-cover ring-4 ring-purple-100 shadow-md"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=9333ea&color=fff&size=128&bold=true`;
                      }}
                    />
                  ) : (
                    <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center ring-4 ring-purple-100 shadow-md`}>
                      <span className="text-white font-bold text-xl">{userName.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <h1 className="text-xl font-bold text-gray-900">{userName} - {config.name}</h1>
                  
                  {/* Horizontal User Details - Matching UserActivityDashboard */}
                  <div className="flex items-center gap-6 mt-2">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-400 uppercase">ID</p>
                        <p className="text-sm text-gray-700 font-medium">{userId}</p>
                      </div>
                    </div>

                    {userDetails.email && userDetails.email !== "-" && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-500" />
                        <div>
                          <p className="text-xs text-gray-400 uppercase">Email</p>
                          <p className="text-sm text-gray-700 font-medium">{userDetails.email}</p>
                        </div>
                      </div>
                    )}

                    {userDetails.country && userDetails.country !== "-" && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-green-500" />
                        <div>
                          <p className="text-xs text-gray-400 uppercase">Country</p>
                          <p className="text-sm text-gray-700 font-medium">{userDetails.country}</p>
                        </div>
                      </div>
                    )}

                    {((userDetails.age && userDetails.age !== "-") || (userDetails.gender && userDetails.gender !== "-")) && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-500" />
                        <div>
                          <p className="text-xs text-gray-400 uppercase">Age • Gender</p>
                          <p className="text-sm text-gray-700 font-medium">
                            {userDetails.age && userDetails.age !== "-" ? userDetails.age : ""}{" "}
                            {userDetails.age && userDetails.age !== "-" && userDetails.gender && userDetails.gender !== "-" ? "• " : ""}
                            {userDetails.gender && userDetails.gender !== "-" ? userDetails.gender : ""}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="flex items-center gap-8">
              <div className="text-right">
                <div className="flex items-center gap-2 justify-end text-gray-500 mb-1">
                  <Clock className="w-4 h-4" />
                  <p className="text-xs uppercase tracking-wider font-medium">Total {config.name} Time</p>
                </div>
                <p className="text-4xl font-bold text-pink-600 leading-none">
                  {formatTime(categoryData.total_time_sec || 0)}
                </p>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-2 justify-end text-gray-500 mb-1">
                  <Activity className="w-4 h-4" />
                  <p className="text-xs uppercase tracking-wider font-medium">Sessions</p>
                </div>
                <p className="text-3xl font-bold text-gray-700 leading-none">
                  {categoryData.total_sessions || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Layout */}
          <div className="lg:hidden space-y-4">
            {/* Top Row - Back Button, Avatar, Name */}
            <div className="flex items-center gap-3">
              <button 
                onClick={handleBack} 
                className="p-2 hover:bg-gray-100 rounded-lg transition flex-shrink-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-700" />
              </button>

              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="relative flex-shrink-0">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={userName}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover ring-2 ring-purple-100 shadow-md"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=9333ea&color=fff&size=128&bold=true`;
                      }}
                    />
                  ) : (
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center ring-2 ring-purple-100 shadow-md`}>
                      <span className="text-white font-bold text-lg">{userName.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{userName} - {config.name}</h1>
                  <p className="text-xs sm:text-sm text-gray-500 truncate">ID: {userId}</p>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl p-3 sm:p-4">
              <div className="flex-1">
                <div className="flex items-center gap-1 text-gray-500 mb-1">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                  <p className="text-xs uppercase tracking-wider font-medium">Total Time</p>
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-pink-600">
                  {formatTime(categoryData.total_time_sec || 0)}
                </p>
              </div>

              <div className="flex-1 text-right">
                <div className="flex items-center gap-1 justify-end text-gray-500 mb-1">
                  <Activity className="w-3 h-3 sm:w-4 sm:h-4" />
                  <p className="text-xs uppercase tracking-wider font-medium">Sessions</p>
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-gray-700">
                  {categoryData.total_sessions || 0}
                </p>
              </div>
            </div>

            {/* User Details Grid - Mobile */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {userDetails.email && userDetails.email !== "-" && (
                <div className="flex items-start gap-2 bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                  <Mail className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400 uppercase mb-0.5">Email</p>
                    <p className="text-xs sm:text-sm text-gray-700 font-medium truncate" title={userDetails.email}>
                      {userDetails.email}
                    </p>
                  </div>
                </div>
              )}

              {userDetails.country && userDetails.country !== "-" && (
                <div className="flex items-start gap-2 bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                  <MapPin className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400 uppercase mb-0.5">Country</p>
                    <p className="text-xs sm:text-sm text-gray-700 font-medium truncate">{userDetails.country}</p>
                  </div>
                </div>
              )}

              {userDetails.age && userDetails.age !== "-" && (
                <div className="flex items-start gap-2 bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                  <Hash className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400 uppercase mb-0.5">Age</p>
                    <p className="text-xs sm:text-sm text-gray-700 font-medium">{userDetails.age}</p>
                  </div>
                </div>
              )}

              {userDetails.gender && userDetails.gender !== "-" && (
                <div className="flex items-start gap-2 bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                  <Users className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400 uppercase mb-0.5">Gender</p>
                    <p className="text-xs sm:text-sm text-gray-700 font-medium">{userDetails.gender}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT GRID */}
      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN - Category Content */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Content Items */}
          {category === "conversations" ? (
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Total Conversations
              </h3>

              <div className="p-6 bg-gray-50 rounded-xl flex items-center justify-between border">
                <p className="text-gray-700 text-lg font-medium">Conversation Count</p>
                <p className="text-3xl font-bold text-pink-600">
                  {categoryData?.content_items?.[0]?.conversation_count || 0}
                </p>
              </div>
            </div>
          ) : categoryData.content_items && categoryData.content_items.length > 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {config.name} Content ({categoryData.content_items.length})
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {categoryData.content_items.map((item, index) => (
                  <div key={index} className={`rounded-xl border-2 p-4 ${config.color}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800 leading-relaxed">
                          {item.content || item.text || "No content available"}
                        </p>
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(item.created_at || item.date)}
                          </span>
                        </div>
                      </div>
                      {config.hasEngagement && (item.liked !== undefined || item.is_liked !== undefined) && (
                        <div className="flex items-center gap-2 shrink-0">
                          {(item.liked === true || item.is_liked === true) && (
                            <ThumbsUp className="w-4 h-4 text-green-600" />
                          )}
                          {(item.liked === false || item.is_liked === false) && (
                            <ThumbsDown className="w-4 h-4 text-red-600" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border p-8">
              <div className="text-center">
                <Icon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No {config.name} Content</h3>
                <p className="text-gray-500">This user hasn't created any {config.name.toLowerCase()} content yet.</p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN - Stats & Activity */}
        <div className="space-y-6">
          
          {/* Activity Summary */}
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">Total Time</span>
                <span className="font-semibold text-gray-900">{formatTime(categoryData.total_time_sec || 0)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">Total Sessions</span>
                <span className="font-semibold text-gray-900">{categoryData.total_sessions || 0}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">Content Items</span>
                <span className="font-semibold text-gray-900">{categoryData.content_items?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Last Activity</span>
                <span className="font-semibold text-gray-900">
                  {formatDate(categoryData.last_activity)}
                </span>
              </div>
            </div>
          </div>

          {/* Engagement Stats */}
          {config.hasEngagement && categoryData.engagement_stats && (
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Engagement</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-xl">
                  <ThumbsUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-600">{categoryData.engagement_stats.likes || 0}</p>
                  <p className="text-xs text-gray-600">Likes</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-xl">
                  <ThumbsDown className="w-8 h-8 text-red-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-red-600">{categoryData.engagement_stats.dislikes || 0}</p>
                  <p className="text-xs text-gray-600">Dislikes</p>
                </div>   
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}