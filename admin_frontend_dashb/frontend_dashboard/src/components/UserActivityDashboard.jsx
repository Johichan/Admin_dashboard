// src/components/UserActivityDashboard.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Mail,
  MapPin,
  Hash,
  Users,
  Smartphone,
  Calendar,
  Activity,
  Home,
  Brain,
  Zap,
  Sparkles,
  Heart,
  Wind,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { getUserActivityData } from "../api";

const ICON_MAPPING = {
  app_usage: Home,
  frequency: Zap,
  affirmations: Sparkles,
  meditations: Brain,
  gratitude: Heart,
  breathing: Wind,
  journaling: BookOpen,
  manifestation: Sparkles,
  manifestations: Sparkles,
  conversations: MessageSquare,
};

const CARD_COLORS = {
  manifestation: "bg-purple-50 border-purple-200 text-purple-700",
  conversations: "bg-gray-50 border-gray-200 text-gray-700",
  breathing: "bg-blue-50 border-blue-200 text-blue-700",
  frequency: "bg-orange-50 border-orange-200 text-orange-700",
  affirmations: "bg-pink-50 border-pink-200 text-pink-700",
  meditations: "bg-indigo-50 border-indigo-200 text-indigo-700",
  gratitude: "bg-yellow-50 border-yellow-200 text-yellow-700",
  journaling: "bg-green-50 border-green-200 text-green-700",
};

export default function UserActivityDashboard() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const passedUserDetails = location.state?.userDetails || {};
  
  // Get the source path - where to go back to (passed from UserDetailTable or other sources)
  // This should be something like "/dashboard?view=User%20Registrations"
  const fromPath = location.state?.from || "/dashboard";

  const [activityData, setActivityData] = useState([]);
  const [totalTime, setTotalTime] = useState(0);
  const [presenceScore, setPresenceScore] = useState(null);
  const [userName, setUserName] = useState("User");
  const [profileImage, setProfileImage] = useState("");
  const [userDetails, setUserDetails] = useState({ email: "", country: "", age: "", gender: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await getUserActivityData(userId);

        setUserName(response.user_name?.trim() || "User");
        setTotalTime(response.total_app_time_sec || 0);
        setPresenceScore(response.presence_score);
        setProfileImage(response.profile_image || "");

        const combinedUserDetails = {
          email: passedUserDetails.email || response.email?.trim() || "",
          country: passedUserDetails.country || response.country?.trim() || "",
          age: passedUserDetails.age || (response.age ? String(response.age).trim() : ""),
          gender: passedUserDetails.gender || response.gender?.trim() || "",
        };

        setUserDetails(combinedUserDetails);

        const processed = (response.activities || []).map((act) => ({
          ...act,
          icon: ICON_MAPPING[act.screen_log_name] || Activity,
          color: CARD_COLORS[act.screen_log_name] || "bg-gray-50 border-gray-200 text-gray-700",
        }));
        setActivityData(processed);
      } catch (err) {
        console.error("Failed to fetch user activity:", err);
      } finally {
        setLoading(false);
      }
    }
    if (userId) fetchData();
  }, [userId, passedUserDetails]);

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

  // Handle back navigation - go to the source path
  const handleBack = () => {
    navigate(fromPath);
  };

  // Handle category card click - Navigate to CategoryDashboard
  const handleCategoryClick = (activity) => {
    const categoryName = activity.screen_log_name;
    
    console.log(`Navigating to CategoryDashboard: ${categoryName}/${userId}`);
    
    // Pass along the original 'from' path so CategoryDashboard can pass it back
    navigate(`/category-dashboard/${categoryName}/${userId}`, {
      state: {
        userDetails: {
          email: userDetails.email || "",
          country: userDetails.country || "",
          age: userDetails.age || "",
          gender: userDetails.gender || ""
        },
        from: fromPath // Pass the original source path
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER — FULLY RESPONSIVE */}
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
                      className="w-16 h-16 rounded-full object-cover ring-4 ring-purple-100 shadow-md"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=9333ea&color=fff&size=128&bold=true`;
                      }}
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center ring-4 ring-purple-100 shadow-md">
                      <span className="text-white font-bold text-xl">{userName.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <h1 className="text-xl font-bold text-gray-900">{userName}</h1>
                  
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

            <div className="flex items-center gap-12">
              {presenceScore !== null && (
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-medium mb-1">Presence Score</p>
                  <p className="text-5xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent leading-none">
                    {presenceScore.toFixed(1)}
                  </p>
                </div>
              )}

              <div className="text-right">
                <div className="flex items-center gap-2 justify-end text-gray-500 mb-1">
                  <Clock className="w-4 h-4" />
                  <p className="text-xs uppercase tracking-wider font-medium">Total Time in App</p>
                </div>
                <p className="text-4xl font-bold text-teal-600 leading-none">{formatTime(totalTime)}</p>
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
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center ring-2 ring-purple-100 shadow-md">
                      <span className="text-white font-bold text-lg">{userName.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{userName}</h1>
                  <p className="text-xs sm:text-sm text-gray-500 truncate">ID: {userId}</p>
                </div>
              </div>
            </div>

            {/* Stats Row - Presence Score & Total Time */}
            <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-purple-50 to-teal-50 rounded-xl p-3 sm:p-4">
              {presenceScore !== null && (
                <div className="flex-1">
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-medium mb-1">Presence Score</p>
                  <p className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {presenceScore.toFixed(1)}
                  </p>
                </div>
              )}

              <div className="flex-1 text-right">
                <div className="flex items-center gap-1 justify-end text-gray-500 mb-1">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                  <p className="text-xs uppercase tracking-wider font-medium">Total Time</p>
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-teal-600">{formatTime(totalTime)}</p>
              </div>
            </div>

            {/* User Details Grid - Mobile Optimized */}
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

      {/* ACTIVITY CARDS — NOW CLICKABLE! */}
      <div className="max-w-7xl mx-auto p-3 sm:p-4 lg:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
          {activityData.length === 0 ? (
            <div className="col-span-full text-center py-12 sm:py-20">
              <Activity className="w-16 h-16 sm:w-20 sm:h-20 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-base sm:text-lg">No activity recorded yet.</p>
            </div>
          ) : (
            activityData.map((act) => {
              const Icon = act.icon;
              const percentage = totalTime > 0 ? (act.total_time_sec / totalTime) * 100 : 0;

              return (
                <div
                  key={act.screen_log_name}
                  className={`rounded-2xl sm:rounded-3xl border-2 p-4 sm:p-5 lg:p-6 shadow-lg bg-gradient-to-br ${act.color} hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-105`}
                  onClick={() => handleCategoryClick(act)}
                >
                  <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <div className="p-2 sm:p-3 bg-white/90 rounded-xl sm:rounded-2xl shadow-md flex-shrink-0">
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base sm:text-lg font-bold truncate">{act.display_name}</h3>
                      <p className="text-xs sm:text-sm opacity-80">
                        {act.session_count} session{act.session_count !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-5">{formatTime(act.total_time_sec)}</div>

                  <div className="text-xs space-y-2 sm:space-y-3 opacity-80">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="truncate">{act.device || "iPhone 14"} • {act.platform || "iOS"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="truncate">Last: {formatDate(act.last_accessed)}</span>
                    </div>
                  </div>

                  {totalTime > 0 && (
                    <div className="mt-4 sm:mt-6">
                      <div className="bg-white/50 rounded-full h-2.5 sm:h-3 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${percentage}%`, background: "currentColor" }}
                        />
                      </div>
                      <p className="text-xs sm:text-sm text-right mt-1.5 sm:mt-2 font-semibold">{percentage.toFixed(1)}%</p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}