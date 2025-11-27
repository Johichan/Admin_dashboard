import { useState, useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Calendar, Filter, MessageSquare, Users, Heart, Sparkles, Wind, Zap, BookOpen, Brain } from "lucide-react";
import {
  getRegistrationsByDate,  
  getRegistrationsByRange,
  getAffirmationsByDate,
  getAffirmationsByRange,
  getGratitudeByDate,
  getGratitudeByRange,
  getManifestationsByDate,
  getManifestationsByRange,
  getBreathingByDate,
  getBreathingByRange,
  getFrequencyByDate,
  getFrequencyByRange,
  getJournalingByDate,
  getJournalingByRange,
  getMeditationByDate,
  getMeditationByRange,
  getConversationsByDate,
  getConversationsByRange
} from "../../src/api/Date_filter_api";
import UserRegistrationsDetail from "./userstable/UserRegistrationsDetail";
import AffirmationUsersDetail from "./userstable/AffirmationUsersDetail";
import GratitudeUsersDetail from "./userstable/GratitudeUsersDetail";
import ManifestationUsersDetail from "./userstable/ManifestationUsersDetail";
import BreathingUsersDetail from "./userstable/BreathingUsersDetail";
import FrequencyUsersDetail from "./userstable/FrequencyUsersDetail";
import JournalingUsersDetail from "./userstable/JournalingUsersDetail";
import MeditationUsersDetail from "./userstable/MeditationUsersDetail";
import ConversationUsersDetail from "./userstable/ConversationUsersDetail";

// Map view parameter to activeDetailView value
// These keys must match exactly what's passed in the URL ?view= parameter
const VIEW_PARAM_MAP = {
  // From UserDetailTable titles
  "User Registrations": "registrations",
  "Affirmation Users": "affirmations",
  "Gratitude Users": "gratitude",
  "Manifestation Users": "manifestations",
  "Breathing Users": "breathing",
  "Frequency Users": "frequency",
  "Journaling Users": "journaling",
  "Meditation Users": "meditation",
  "Conversation Users": "conversations",
  // Direct mappings (in case they're passed differently)
  "registrations": "registrations",
  "affirmations": "affirmations",
  "gratitude": "gratitude",
  "manifestations": "manifestations",
  "breathing": "breathing",
  "frequency": "frequency",
  "journaling": "journaling",
  "meditation": "meditation",
  "conversations": "conversations",
};

export default function Dashboard({ email, onLogout }) {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // ========================================
  // STATE MANAGEMENT
  // ========================================
  
  // View State - to toggle between dashboard and detail views
  const [activeView, setActiveView] = useState(() => {
    const viewParam = searchParams.get("view");
    return viewParam ? "detail" : "dashboard";
  });
  const [activeDetailView, setActiveDetailView] = useState(() => {
    const viewParam = searchParams.get("view");
    if (viewParam) {
      const VIEW_PARAM_MAP_INIT = {
        "User Registrations": "registrations",
        "Affirmation Users": "affirmations",
        "Gratitude Users": "gratitude",
        "Manifestation Users": "manifestations",
        "Breathing Users": "breathing",
        "Frequency Users": "frequency",
        "Journaling Users": "journaling",
        "Meditation Users": "meditation",
        "Conversation Users": "conversations",
        "registrations": "registrations",
        "affirmations": "affirmations",
        "gratitude": "gratitude",
        "manifestations": "manifestations",
        "breathing": "breathing",
        "frequency": "frequency",
        "journaling": "journaling",
        "meditation": "meditation",
        "conversations": "conversations",
      };
      return VIEW_PARAM_MAP_INIT[viewParam] || null;
    }
    return null;
  });
  
  // Filter State - Initialize from URL params or defaults
  const [mode, setMode] = useState(() => {
    return searchParams.get("mode") || "daily";
  });
  const [date, setDate] = useState(() => {
    const dateParam = searchParams.get("date");
    if (dateParam) return dateParam;
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [startDate, setStartDate] = useState(() => {
    return searchParams.get("startDate") || "";
  });
  const [endDate, setEndDate] = useState(() => {
    return searchParams.get("endDate") || "";
  });

  // Data State
  const [data, setData] = useState({ count: 0, change_difference: null, change_percentage: null });
  const [dataAffirmations, setDataAffirmations] = useState({
    total_affirmations: 0,
    unique_users: 0,
    change_difference: null,
    change_percentage: null,
  });
  const [dataGratitude, setDataGratitude] = useState({ 
    total: 0, 
    unique_users: 0, 
    likes: 0, 
    dislikes: 0,
    change_difference: null,
    change_percentage: null,
  });
  const [dataManifestations, setDataManifestations] = useState({ 
    total_manifestations: 0, 
    unique_users: 0,
    change_difference: null,
    change_percentage: null,
  });
  const [dataBreathing, setDataBreathing] = useState({
    total_entries: 0,
    unique_users: 0,
    start_date: null,
    end_date: null,
    change_difference: null,
    change_percentage: null,
  });
  const [dataFrequency, setDataFrequency] = useState({
    total: 0,
    unique_users: 0,
    likes: 0,
    dislikes: 0,
    change_difference: null,
    change_percentage: null,
  });

  const [dataJournaling, setDataJournaling] = useState({
    total_entries: 0,
    unique_users: 0,
    start_date: null,
    end_date: null,
    change_difference: null,
    change_percentage: null,
  });

  const [dataMeditation, setDataMeditation] = useState({
    total_entries: 0,
    unique_users: 0,
    start_date: null,
    end_date: null,
    change_difference: null,
    change_percentage: null,
  });

  // Conversations State
  const [dataConversations, setDataConversations] = useState({
    total_entries: 0,
    unique_users: 0,
    start_date: null,
    end_date: null,
    change_difference: null,
    change_percentage: null,
  });

  // ========================================
  // RESTORE VIEW FROM URL PARAMS
  // ========================================
  useEffect(() => {
    const viewParam = searchParams.get("view");
    const modeParam = searchParams.get("mode");
    const dateParam = searchParams.get("date");
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    
    // Restore date filters if present
    if (modeParam) {
      setMode(modeParam);
    }
    if (dateParam) {
      setDate(dateParam);
    }
    if (startDateParam) {
      setStartDate(startDateParam);
    }
    if (endDateParam) {
      setEndDate(endDateParam);
    }
    
    // Restore the view
    if (viewParam) {
      const detailView = VIEW_PARAM_MAP[viewParam];
      if (detailView) {
        setActiveDetailView(detailView);
        setActiveView("detail");
      }
    }
  }, [searchParams]);

  // ========================================
  // SIDE EFFECTS
  // ========================================

  // Fetch Registrations & Affirmations
  useEffect(() => {
    async function fetchData() {
      try {
        if (mode === "daily" && date) {
          const resultReg = await getRegistrationsByDate(date);
          setData(resultReg);

          const resultAff = await getAffirmationsByDate(date);
          setDataAffirmations(resultAff);
        } else if (mode === "range" && startDate && endDate) {
          const resultReg = await getRegistrationsByRange(startDate, endDate);
          setData(resultReg);

          const resultAff = await getAffirmationsByRange(startDate, endDate);
          setDataAffirmations(resultAff);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      }
    }
    fetchData();
  }, [mode, date, startDate, endDate]);

  // Fetch Gratitude
  useEffect(() => {
    async function fetchData() {
      try {
        if (mode === "daily" && date) {
          const resultGrat = await getGratitudeByDate(date);
          setDataGratitude(resultGrat);
        } else if (mode === "range" && startDate && endDate) {
          const resultGrat = await getGratitudeByRange(startDate, endDate);
          setDataGratitude(resultGrat);
        }
      } catch (err) {
        console.error("Failed to fetch gratitude data", err);
      }
    }
    fetchData();
  }, [mode, date, startDate, endDate]);

  // Fetch Manifestations
  useEffect(() => {
    async function fetchManifestations() {
      try {
        if (mode === "daily" && date) {
          const result = await getManifestationsByDate(date);
          setDataManifestations(result);
        } else if (mode === "range" && startDate && endDate) {
          const result = await getManifestationsByRange(startDate, endDate);
          setDataManifestations(result);
        }
      } catch (err) {
        console.error("Failed to fetch manifestations", err);
      }
    }
    fetchManifestations();
  }, [mode, date, startDate, endDate]);

  // Fetch Breathing
  useEffect(() => {
    async function fetchBreathing() {
      try {
        if (mode === "daily" && date) {
          const result = await getBreathingByDate(date);
          setDataBreathing(result);
        } else if (mode === "range" && startDate && endDate) {
          const result = await getBreathingByRange(startDate, endDate);
          setDataBreathing(result);
        }
      } catch (err) {
        console.error("Failed to fetch breathing data", err);
      }
    }
    fetchBreathing();
  }, [mode, date, startDate, endDate]);

  // Fetch Frequency
  useEffect(() => {
    async function fetchData() {
      try {
        if (mode === "daily" && date) {
          const freq = await getFrequencyByDate(date);
          setDataFrequency(freq);
        } else if (mode === "range" && startDate && endDate) {
          const freq = await getFrequencyByRange(startDate, endDate);
          setDataFrequency(freq);
        }
      } catch (err) {
        console.error("Failed to fetch frequency data", err);
      }
    }
    fetchData();
  }, [mode, date, startDate, endDate]);

  // Fetch Journaling
  useEffect(() => {
    async function fetchJournaling() {
      try {
        if (mode === "daily" && date) {
          const res = await getJournalingByDate(date);
          setDataJournaling(res);
        } else if (mode === "range" && startDate && endDate) {
          const res = await getJournalingByRange(startDate, endDate);
          setDataJournaling(res);
        }
      } catch (err) {
        console.error("Failed to fetch journaling data", err);
      }
    }

    fetchJournaling();
  }, [mode, date, startDate, endDate]);

  // Fetch Meditation
  useEffect(() => {
    const fetchMeditation = async () => {
      try {
        if (mode === "daily") {
          const data = await getMeditationByDate(date);
          setDataMeditation(data);
        } else {
          const data = await getMeditationByRange(startDate, endDate);
          setDataMeditation(data);
        }
      } catch (err) {
        console.error("Error fetching meditation data", err);
      }
    };

    fetchMeditation();
  }, [mode, date, startDate, endDate]);

  // Fetch Conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        if (mode === "daily" && date) {
          const data = await getConversationsByDate(date);
          setDataConversations(data);
        } else if (mode === "range" && startDate && endDate) {
          const data = await getConversationsByRange(startDate, endDate);
          setDataConversations(data);
        }
      } catch (err) {
        console.error("Error fetching conversations data", err);
      }
    };
    fetchConversations();
  }, [mode, date, startDate, endDate]);

  // Handle card clicks to show detail views
  const handleCardClick = (viewType) => {
    setActiveDetailView(viewType);
    setActiveView("detail");
  };

  // Handle going back to dashboard view
  const handleBackToDashboard = () => {
    setActiveView("dashboard");
    setActiveDetailView(null);
    // Keep the date params, only clear the view param
    const newParams = new URLSearchParams();
    if (mode) newParams.set("mode", mode);
    if (mode === "daily" && date) {
      newParams.set("date", date);
    } else if (mode === "range" && startDate && endDate) {
      newParams.set("startDate", startDate);
      newParams.set("endDate", endDate);
    }
    setSearchParams(newParams);
  };

  // ========================================
  // RENDER DETAIL VIEW
  // ========================================
  const renderDetailView = () => {
    switch (activeDetailView) {
      case "registrations":
        return (
          <UserRegistrationsDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "affirmations":
        return (
          <AffirmationUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "gratitude":
        return (
          <GratitudeUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "manifestations":
        return (
          <ManifestationUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "breathing":
        return (
          <BreathingUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "frequency":
        return (
          <FrequencyUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "journaling":
        return (
          <JournalingUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "meditation":
        return (
          <MeditationUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      case "conversations":
        return (
          <ConversationUsersDetail
            onBack={handleBackToDashboard}
            mode={mode}
            date={date}
            startDate={startDate}
            endDate={endDate}
          />
        );

      default:
        return null;
    }
  };


  // ========================================
  // RENDER DASHBOARD VIEW
  // ========================================
  const renderDashboard = () => {
    return (
      <>
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to your Dashboard! 🎉
          </h1>
          <p className="text-gray-600">
            Your password has been successfully updated and you're all set.
          </p>
        </div>

        {/* Global Date Filter */}
        <div className="bg-white rounded-xl shadow-sm p-5 border mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Filter className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Date Filter</h3>
                <p className="text-xs text-gray-500">Apply to all statistics</p>
              </div>
            </div>

            {/* Mode Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
              <button
                onClick={() => setMode("daily")}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  mode === "daily"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Daily
              </button>
              <button
                onClick={() => setMode("range")}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  mode === "range"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Date Range
              </button>
            </div>
          </div>

          {/* Daily Date Picker */}
          {mode === "daily" && (
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-2 border rounded-lg px-3 py-2 w-52 text-sm focus:ring-2 focus:ring-indigo-500"
            />
          )}

          {/* Range Date Picker */}
          {mode === "range" && (
            <div className="flex items-end gap-3">
              <div className="w-52">
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  From Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={endDate}
                  className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>
              <div className="w-52">
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  To Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
          )}
        </div>

        {/* Dashboard Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* User Registrations Card */}
          <div 
            className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleCardClick("registrations")}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">
                User Registrations
              </h4>
              {data.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    data.change_difference > 0
                      ? "text-green-600"
                      : data.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {data.change_difference > 0 ? "↑" : data.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${data.change_difference > 0 ? "+" : ""}${data.change_difference}`
                    : `${data.change_percentage > 0 ? "+" : ""}${data.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-indigo-100 text-indigo-600">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {data.count}
            </h3>
            <div className="mt-2 text-xs text-indigo-600">Click to view details</div>
          </div>

          {/* Affirmations Card */}
          <div 
              className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleCardClick("affirmations")}
            >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">
                Affirmations
              </h4>
              {dataAffirmations.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataAffirmations.change_difference > 0
                      ? "text-green-600"
                      : dataAffirmations.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataAffirmations.change_difference > 0 ? "↑" : dataAffirmations.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${dataAffirmations.change_difference > 0 ? "+" : ""}${dataAffirmations.change_difference}`
                    : `${dataAffirmations.change_percentage > 0 ? "+" : ""}${dataAffirmations.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-purple-100 text-purple-600">
                <Sparkles className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {dataAffirmations.unique_users}
            </h3>
          </div>

          {/* Gratitude Card */}
          <div
            className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleCardClick("gratitude")}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Gratitude</h4>
              {dataGratitude.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataGratitude.change_difference > 0
                      ? "text-green-600"
                      : dataGratitude.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataGratitude.change_difference > 0 ? "↑" : dataGratitude.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${dataGratitude.change_difference > 0 ? "+" : ""}${dataGratitude.change_difference}`
                    : `${dataGratitude.change_percentage > 0 ? "+" : ""}${dataGratitude.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-purple-100 text-purple-600">
                <Heart className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {dataGratitude.unique_users}
            </h3>
          </div>

          {/* Manifestations Card */}
          <div 
            className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleCardClick("manifestations")}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Manifestations</h4>
              {dataManifestations.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataManifestations.change_difference > 0
                      ? "text-green-600"
                      : dataManifestations.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataManifestations.change_difference > 0 ? "↑" : dataManifestations.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${dataManifestations.change_difference > 0 ? "+" : ""}${dataManifestations.change_difference}`
                    : `${dataManifestations.change_percentage > 0 ? "+" : ""}${dataManifestations.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-yellow-100 text-yellow-600">
                <Sparkles className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {dataManifestations.unique_users}
            </h3>
          </div>

          {/* Breathing Card */}
          <div
            className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleCardClick("breathing")}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Breathing</h4>
              {dataBreathing.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataBreathing.change_difference > 0
                      ? "text-green-600"
                      : dataBreathing.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataBreathing.change_difference > 0 ? "↑" : dataBreathing.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${dataBreathing.change_difference > 0 ? "+" : ""}${dataBreathing.change_difference}`
                    : `${dataBreathing.change_percentage > 0 ? "+" : ""}${dataBreathing.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-blue-100 text-blue-600">
                <Wind className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {dataBreathing.unique_users}
            </h3>
          </div>

          {/* Frequency Card */}
          <div
              className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleCardClick("frequency")}
            >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Frequency</h4>
              {dataFrequency.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataFrequency.change_difference > 0
                      ? "text-green-600"
                      : dataFrequency.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataFrequency.change_difference > 0 ? "↑" : dataFrequency.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${dataFrequency.change_difference > 0 ? "+" : ""}${dataFrequency.change_difference}`
                    : `${dataFrequency.change_percentage > 0 ? "+" : ""}${dataFrequency.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-green-100 text-green-600">
                <Zap className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {mode === "daily"
                ? (dataFrequency.unique_users || 0)
                : (dataFrequency.unique_users || 0)}   
            </h3>
          </div>


          {/* Journaling */}
          <div 
              className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleCardClick("journaling")}
            >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Journaling</h4>
              {dataJournaling.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataJournaling.change_difference > 0
                      ? "text-green-600"
                      : dataJournaling.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataJournaling.change_difference > 0 ? "↑" : dataJournaling.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${dataJournaling.change_difference > 0 ? "+" : ""}${dataJournaling.change_difference}`
                    : `${dataJournaling.change_percentage > 0 ? "+" : ""}${dataJournaling.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-orange-100 text-orange-600">
                <BookOpen className="w-6 h-6" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {dataJournaling.unique_users || 0}
            </h3>
          </div>

         {/* Meditation Card */}
          <div
              className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleCardClick("meditation")}
            >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Meditation</h4>

              {dataMeditation.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataMeditation.change_difference > 0
                      ? "text-green-600"
                      : dataMeditation.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataMeditation.change_difference > 0 ? "↑" : dataMeditation.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily"
                    ? `${dataMeditation.change_difference > 0 ? "+" : ""}${dataMeditation.change_difference}`
                    : `${dataMeditation.change_percentage > 0 ? "+" : ""}${dataMeditation.change_percentage}%`
                  }
                </span>
              )}
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-indigo-100 text-indigo-600">
                <Brain className="w-6 h-6" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {dataMeditation.unique_users || 0}
            </h3>
          </div>


          {/* Conversations Card */}
         <div
              className="bg-white rounded-xl shadow-sm p-6 border cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleCardClick("conversations")}
            >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Conversations</h4>
              {dataConversations.change_difference !== null && (
                <span
                  className={`text-sm font-medium flex items-center ${
                    dataConversations.change_difference > 0
                      ? "text-green-600"
                      : dataConversations.change_difference < 0
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {dataConversations.change_difference > 0 ? "↑" : dataConversations.change_difference < 0 ? "↓" : ""}{" "}
                  {mode === "daily" 
                    ? `${dataConversations.change_difference > 0 ? "+" : ""}${dataConversations.change_difference}`
                    : `${dataConversations.change_percentage > 0 ? "+" : ""}${dataConversations.change_percentage}%`
                  }
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-blue-100 text-blue-600">
                <MessageSquare className="w-6 h-6" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {mode === "daily"
                ? (dataConversations.unique_users || 0)
                : (dataConversations.unique_users || 0)}
            </h3>
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm p-6 border">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Recent Activity
          </h2>
          <p className="text-gray-600">
            Your dashboard is ready! Start exploring your data and analytics.
          </p>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === "dashboard" ? renderDashboard() : renderDetailView()}
      </main>
    </div>
  );
}