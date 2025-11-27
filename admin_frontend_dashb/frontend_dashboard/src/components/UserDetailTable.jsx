// src/components/UserDetailTable.jsx
import { useEffect, useState } from "react";
import { ArrowLeft, Search, ChevronUp, ChevronDown } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export default function UserDetailTable({
  title,
  icon: Icon,
  iconClasses,
  highlightColor = "blue",
  apiCall,
  onBack,
  mode,
  date,
  startDate,
  endDate,
}) {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState({ key: "first_name", direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 30;
  const navigate = useNavigate();
  const location = useLocation();

  // Universal user ID finder — works no matter what the backend sends
  const getUserId = (user) => {
    return (
      user.ilo_user_id ||
      user.user_id ||
      user.id ||
      user._id ||
      user.uid ||
      user.userId ||
      user.ILoUserId ||
      user.user ||
      null
    );
  };

  // Map titles to category names for routing
  const getCategoryFromTitle = (title) => {
    const categoryMap = {
      "Affirmation Users": "affirmations",
      "Meditation Users": "meditations", 
      "Gratitude Users": "gratitude",
      "Breathing Users": "breathing",
      "Journaling Users": "journaling",
      "Manifestation Users": "manifestation",
      "Frequency Users": "frequency",
      "Conversation Users": "conversations"
    };
    return categoryMap[title] || null;
  };

  // Enhanced handleFirstNameClick with category routing
  const handleFirstNameClick = (user) => {
    const userId = getUserId(user);
    if (userId) {
      // Pass the user details through navigation state
      const userDetails = {
        email: user.email || "",
        country: user.country || "",
        age: user.age || "",
        gender: user.gender || ""
      };
      
      // Create a "from" path that includes the view parameter AND date filters
      // This will allow Dashboard to restore the correct table view with the same filters
      let fromPath = `/dashboard?view=${encodeURIComponent(title)}`;
      
      // Add date filter params to preserve the filter state
      if (mode === "daily" && date) {
        fromPath += `&mode=daily&date=${date}`;
      } else if (mode === "range" && startDate && endDate) {
        fromPath += `&mode=range&startDate=${startDate}&endDate=${endDate}`;
      }
      
      // Check if this is a category-specific view
      const category = getCategoryFromTitle(title);
      
      if (category) {
        // Navigate to CategoryDashboard for specific categories
        navigate(`/category-dashboard/${category}/${userId}`, { 
          state: { 
            userDetails,
            from: fromPath
          } 
        });
      } else {
        // Navigate to UserActivity for registrations and other views
        navigate(`/user-activity/${userId}`, { 
          state: { 
            userDetails,
            from: fromPath
          } 
        });
      }
    }
  };

  useEffect(() => {
    if (!apiCall?.daily && !apiCall?.range) return;

    async function fetchData() {
      try {
        setLoading(true);
        const res = mode === "daily"
          ? await apiCall.daily(date)
          : await apiCall.range(startDate, endDate);

        let list = Array.isArray(res) ? res : res?.users || res?.data || res?.results || [];

        const normalized = list.map(u => ({
          ilo_user_id: getUserId(u),
          first_name: u.reg_fname || u.first_name || u.fname || u.name || "User",
          last_name: u.reg_lname || u.last_name || u.lname || u.surname || "",
          email: u.email || u.reg_email || u.user_email || "-",
          country: u.country || u.reg_country || "-",
          age: u.reg_age != null ? String(u.reg_age) : (u.age || "-"),
          gender: (() => {
            const g = u.reg_gender || u.gender || u.sex;
            if (!g) return "-";
            const lower = g.toString().toLowerCase();
            return lower.includes("female") ? "Female" : lower.includes("male") ? "Male" : "Other";
          })(),
        }));

        setUsers(normalized);
        setFiltered(normalized);
      } catch (err) {
        console.error("Failed to load users:", err);
        setUsers([]);
        setFiltered([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [mode, date, startDate, endDate, apiCall]);

  // Search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFiltered(users);
      return;
    }
    const term = searchTerm.toLowerCase();
    const filteredUsers = users.filter(u =>
      `${u.first_name} ${u.last_name} ${u.email} ${u.country}`.toLowerCase().includes(term)
    );
    setFiltered(filteredUsers);
    setCurrentPage(1);
  }, [searchTerm, users]);

  // Sorting
  const sorted = [...filtered].sort((a, b) => {
    const A = (a[sortConfig.key] || "").toString().toLowerCase();
    const B = (b[sortConfig.key] || "").toString().toLowerCase();
    return A.localeCompare(B) * (sortConfig.direction === "asc" ? 1 : -1);
  });

  const requestSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const totalPages = Math.ceil(sorted.length / rowsPerPage);
  const pageRows = sorted.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-16">
        <Icon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">No users found for this category</p>
      </div>
    );
  }

  // Show category indicator if this is a category-specific view
  const category = getCategoryFromTitle(title);

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-500">
              {users.length} users
              {category && (
                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  Category: {category}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className={`p-3 rounded-xl ${iconClasses || 'bg-indigo-600'}`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or country..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded-xl">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              {["first_name", "last_name", "email", "country", "age", "gender"].map((key) => (
                <th
                  key={key}
                  onClick={() => requestSort(key)}
                  className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-1">
                    {key === "first_name" ? "First Name" : key.replace("_", " ")}
                    {sortConfig.key === key && (
                      sortConfig.direction === "asc" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {pageRows.map((user) => (
              <tr key={user.ilo_user_id || user.email} className="hover:bg-gray-50 transition">
                <td
                  onClick={() => handleFirstNameClick(user)}
                  className="px-6 py-4 text-sm font-medium text-blue-600 hover:text-blue-800 underline cursor-pointer whitespace-nowrap"
                >
                  {user.first_name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{user.last_name || "-"}</td>
                <td className="px-6 py-4 text-sm text-gray-700 truncate max-w-xs">{user.email}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{user.country}</td>
                <td className="px-6 py-4 text-sm text-gray-700 text-center">{user.age}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{user.gender}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-5 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="px-5 py-2 text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-5 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}