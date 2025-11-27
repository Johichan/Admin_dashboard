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

