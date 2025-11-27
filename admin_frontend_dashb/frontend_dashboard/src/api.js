// --- Helper Functions ---
// Get auth headers including the user ID for role-based authorization
// ✅ FIXED: consistent with LoginForm.jsx
export function getAuthHeaders() {
  const token = localStorage.getItem("access_token");  // must match LoginForm key!

  if (!token) {
    console.warn("⚠️ No JWT token found in localStorage");
  }

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ✅ NEW: Get current user info including role
export async function getUserInfo() {
  try {
    const response = await fetch("http://127.0.0.1:8000/user-info", {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const userInfo = await response.json();
    console.log("✅ User info retrieved:", userInfo);
    return userInfo;
  } catch (error) {
    console.error("❌ Error getting user info:", error);
    return {
      username: "anonymous",
      role: "user",
      can_create: false,
      can_edit: false,
      can_delete: false
    };
  }
}

// --- Auth ---
export async function loginUser(email, password) {
  const resp = await fetch("http://127.0.0.1:8000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await resp.json();

  // ✅ FIX: Store token properly
  if (resp.ok && data.access_token) {
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("userId", data.id);
    localStorage.setItem("userEmail", data.email);
    localStorage.setItem("userRole", data.role);
    localStorage.setItem("username", data.username);
  } else {
    console.warn("⚠️ Login response missing access_token:", data);
  }

  return data;   // contains: success, email, role, id, etc.
}

export async function createPassword(email, temporaryPassword, newPassword) {
  const response = await fetch("http://localhost:8000/create-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      temporary_password: temporaryPassword,
      new_password: newPassword,
    }),
  });
  if (!response.ok) throw new Error((await response.json()).detail || `HTTP ${response.status}`);
  return await response.json();
}

// --- Users ---
export async function getUsers() {
  const response = await fetch("http://localhost:8000/users", {
    headers: getAuthHeaders()
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

export async function createUser(username, email, temporaryPassword, role, status) {
  const response = await fetch("http://localhost:8000/create-user", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ 
      username, 
      email, 
      temporary_password: temporaryPassword, 
      role, 
      status 
    }),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || `HTTP ${response.status}`);
  }
  
  return await response.json();
}

export async function updateUser(id, { username, email, role, status }) {
  const response = await fetch(`http://localhost:8000/update-user/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ username, email, role, status }),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || `HTTP ${response.status}`);
  }
  
  return await response.json();
}

export async function softDeleteUser(id) {
  const response = await fetch(`http://localhost:8000/delete-user/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders()
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || `HTTP ${response.status}`);
  }
  
  return await response.json();
}

export async function restoreUser(id) {
  const response = await fetch(`http://localhost:8000/restore-user/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders()
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || `HTTP ${response.status}`);
  }
  
  return await response.json();
}


// ✅ FIXED VERSION — includes Authorization header
export const getCategories = async () => {
  try {
    console.log("Fetching categories from API...");

    const response = await fetch("http://127.0.0.1:8000/categories", {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw API response:", data);

    return data.categories || [];
  } catch (error) {
    console.error("getCategories error:", error);
    return [];
  }
};

export const getSubcategories = async (categoryId) => {
  try {
    console.log("Fetching subcategories for category:", categoryId);
    const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}/subcategories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw subcategories response:", data);

    return data.subcategories || [];
  } catch (error) {
    console.error("getSubcategories error:", error);
    throw error;
  }
};

export const createSubcategory = async (categoryId, subcategoryData) => {
  try {
    console.log("Creating subcategory:", { categoryId, subcategoryData });
    const response = await fetch(
      `http://127.0.0.1:8000/categories/${categoryId}/subcategories`,
      {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(subcategoryData),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("createSubcategory error:", error);
    throw error;
  }
};

export const updateSubcategory = async (categoryId, subcategoryId, updateData) => {
  try {
    console.log("Updating subcategory:", { categoryId, subcategoryId, updateData });
    const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("updateSubcategory error:", error);
    throw error;
  }
};

export const deleteSubcategory = async (categoryId, subcategoryId) => {
  try {
    console.log("Deleting subcategory:", { categoryId, subcategoryId });
    const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("deleteSubcategory error:", error);
    throw error;
  }
};
//src/api"

export async function getUserRegistrationsDetail() {
     try {
       const response = await fetch("http://localhost:8000/user-registrations-detail", {
         headers: getAuthHeaders()
       });
       
       if (!response.ok) throw new Error(`HTTP ${response.status}`);
       
       return await response.json();
     } catch (error) {
       console.error("Failed to fetch user registration details:", error);
       throw error;
     }
   }

   export async function getAffirmationUsersByDate(date) {
  const res = await fetch(
    `http://localhost:8000/affirmations/users/by-date?day=${date}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch affirmation users by date");
  }

  return await res.json(); // { users: [...] }
}


// Add these functions to your Date_filter_api.js file

// ✅ Get gratitude users by date
export async function getGratitudeUsersByDate(date) {
  try {
    const response = await fetch(`http://localhost:8000/gratitude/users/by-date?day=${date}`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.total_users || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch gratitude users by date:", error);
    throw error;
  }
}

// ✅ Get gratitude users by date range
export async function getGratitudeUsersByRange(startDate, endDate) {
  try {
    const response = await fetch(
      `http://localhost:8000/gratitude/users/by-range?start_date=${startDate}&end_date=${endDate}`,
      {
        headers: getAuthHeaders()
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.users?.length || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch gratitude users by range:", error);
    throw error;
  }
}

// Add these functions to your Date_filter_api.js file

// ✅ Get manifestation users by date
export async function getManifestationUsersByDate(date) {
  try {
    const response = await fetch(`http://localhost:8000/manifestation/users/by-date?day=${date}`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.total_users || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch manifestation users by date:", error);
    throw error;
  }
}

// ✅ Get manifestation users by date range
export async function getManifestationUsersByRange(startDate, endDate) {
  try {
    const response = await fetch(
      `http://localhost:8000/manifestation/users/by-range?start_date=${startDate}&end_date=${endDate}`,
      {
        headers: getAuthHeaders()
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.users?.length || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch manifestation users by range:", error);
    throw error;
  }
}

// Add these functions to your Date_filter_api.js file

// ✅ Get breathing users by date
export async function getBreathingUsersByDate(date) {
  try {
    const response = await fetch(`http://localhost:8000/breathing/users/by-date?day=${date}`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.total_users || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch breathing users by date:", error);
    throw error;
  }
}

// ✅ Get breathing users by date range
export async function getBreathingUsersByRange(startDate, endDate) {
  try {
    const response = await fetch(
      `http://localhost:8000/breathing/users/by-range?start_date=${startDate}&end_date=${endDate}`,
      {
        headers: getAuthHeaders()
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.users?.length || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch breathing users by range:", error);
    throw error;
  }
}

// Add these functions to your Date_filter_api.js file

// ✅ Get frequency users by date
export async function getFrequencyUsersByDate(date) {
  try {
    const response = await fetch(`http://localhost:8000/frequency/users/by-date?day=${date}`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.total_users || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch frequency users by date:", error);
    throw error;
  }
}

// ✅ Get frequency users by date range
export async function getFrequencyUsersByRange(startDate, endDate) {
  try {
    const response = await fetch(
      `http://localhost:8000/frequency/users/by-range?start_date=${startDate}&end_date=${endDate}`,
      {
        headers: getAuthHeaders()
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.users?.length || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch frequency users by range:", error);
    throw error;
  }
}

// Add these functions to your api.js file

// ✅ Get journaling users by date
export async function getJournalingUsersByDate(date) {
  try {
    const response = await fetch(`http://localhost:8000/journaling/users/by-date?day=${date}`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.total_users || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch journaling users by date:", error);
    throw error;
  }
}

// ✅ Get journaling users by date range
export async function getJournalingUsersByRange(startDate, endDate) {
  try {
    const response = await fetch(
      `http://localhost:8000/journaling/users/by-range?start_date=${startDate}&end_date=${endDate}`,
      {
        headers: getAuthHeaders()
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.users?.length || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch journaling users by range:", error);
    throw error;
  }
}

// Add these functions to your api.js file

// ✅ Get meditation users by date
export async function getMeditationUsersByDate(date) {
  try {
    const response = await fetch(`http://localhost:8000/meditation/users/by-date?day=${date}`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.total_users || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch meditation users by date:", error);
    throw error;
  }
}

// ✅ Get meditation users by date range
export async function getMeditationUsersByRange(startDate, endDate) {
  try {
    const response = await fetch(
      `http://localhost:8000/meditation/users/by-range?start_date=${startDate}&end_date=${endDate}`,
      {
        headers: getAuthHeaders()
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.users?.length || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch meditation users by range:", error);
    throw error;
  }
}

// Add these functions to your api.js file

// ✅ Get conversation users by date
export async function getConversationUsersByDate(date) {
  try {
    const response = await fetch(`http://localhost:8000/conversations/users/by-date?day=${date}`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.total_users || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch conversation users by date:", error);
    throw error;
  }
}

// ✅ Get conversation users by date range
export async function getConversationUsersByRange(startDate, endDate) {
  try {
    const response = await fetch(
      `http://localhost:8000/conversations/users/by-range?start_date=${startDate}&end_date=${endDate}`,
      {
        headers: getAuthHeaders()
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      users: data.users || [],
      total_users: data.users?.length || 0
    };
    
  } catch (error) {
    console.error("Failed to fetch conversation users by range:", error);
    throw error;
  }
}


export async function getUserActivityData(userId, startDate, endDate) {
  try {
    // Only add valid dates to the URL
    const params = new URLSearchParams();

    if (startDate && startDate !== "null" && startDate !== "undefined") {
      params.append("start_date", startDate);
    }

    if (endDate && endDate !== "null" && endDate !== "undefined") {
      params.append("end_date", endDate);
    }

    const url = `http://localhost:8000/api/user-activity/${userId}?${params.toString()}`;

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        // Add authorization header if needed
        // 'Authorization': `Bearer ${getAuthToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error("Failed to fetch user activity data:", error);
    throw error;
  }
}

// Function to get user details by userId
export async function getUserDetails(userId) {
  try {
    const response = await fetch(`http://localhost:8000/api/user-registrations-detail/${userId}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    return data.user;
  } catch (error) {
    console.error("Failed to fetch user details:", error);
    throw error;
  }
}
