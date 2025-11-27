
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

// --- Auth ---
export async function loginUser(email, password) {
  const resp = await fetch("http://127.0.0.1:8000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await resp.json();
  
  if (data.success) {
    // Store user info in localStorage for future requests
    localStorage.setItem("userId", data.id);
    localStorage.setItem("userEmail", data.email);
    localStorage.setItem("userRole", data.role);
    localStorage.setItem("username", data.username);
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



// ✅ NEW: Get current user info including role JWT in localStorage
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



