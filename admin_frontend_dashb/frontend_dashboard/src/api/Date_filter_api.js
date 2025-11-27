// --- Registration APIs ---
export async function getRegistrationsByDate(date = null) {
  let url = "http://localhost:8000/registrations";
  if (date) url += `?day=${date}`; // optional date filter
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch registrations");
  return await response.json();
}

// ✅ Get registrations between two dates
export async function getRegistrationsByRange(startDate, endDate) {
  let url = `http://localhost:8000/registrations/range?start_date=${startDate}&end_date=${endDate}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch registrations range");
  return await response.json();
}

// api/Date_filter_api.js
export async function getUserRegistrationsDetail(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const url = `http://localhost:8000/user-registrations-detail?${query}`;

    console.log("Fetching users →", url); // Remove this line later

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Handle both old and new backend responses
    if (data.users !== undefined) {
      return {
        users: data.users || [],
        total_users: data.total_users || data.users?.length || 0,
      };
    }

    // If backend still returns { success: true, users: [...] }
    if (data.success && data.users) {
      return {
        users: data.users,
        total_users: data.total_users || data.users.length,
      };
    }

    return { users: [], total_users: 0 };
  } catch (error) {
    console.error("Failed to fetch user registrations:", error);
    return { users: [], total_users: 0 };
  }
}




// --- Other APIs (Unchanged) ---
export async function getAffirmationsByDate(date) {
  const res = await fetch(`http://localhost:8000/affirmations?day=${date}`);
  return res.json();
}

export async function getAffirmationsByRange(startDate, endDate) {
  const res = await fetch(
    `http://localhost:8000/affirmations/range?start_date=${startDate}&end_date=${endDate}`
  );
  return res.json();
}



export async function getGratitudeByDate(date) {
  const res = await fetch(`http://localhost:8000/gratitude?day=${date}`);
  return res.json();
}

export async function getGratitudeByRange(startDate, endDate) {
  const res = await fetch(`http://localhost:8000/gratitude/range?start_date=${startDate}&end_date=${endDate}`);
  return res.json();
}


// Manifestations
export async function getManifestationsByDate(date) {
  const res = await fetch(`http://localhost:8000/manifestations?day=${date}`);
  return res.json();
}

export async function getManifestationsByRange(start, end) {
  const res = await fetch(`http://localhost:8000/manifestations/range?start_date=${start}&end_date=${end}`);
  return res.json();
}

// Breathing APIs
export async function getBreathingByDate(date) {
  const res = await fetch(`http://localhost:8000/breathing?day=${date}`);
  if (!res.ok) throw new Error("Failed to fetch breathing data");
  return res.json();
}

export async function getBreathingByRange(start, end) {
  const res = await fetch(
    `http://localhost:8000/breathing/range?start_date=${start}&end_date=${end}`
  );
  if (!res.ok) throw new Error("Failed to fetch breathing range data");
  return res.json();
}

// Frequency APIs
export async function getFrequencyByDate(date) {
  const res = await fetch(`http://localhost:8000/frequency?day=${date}`);
  if (!res.ok) throw new Error("Failed to fetch frequency data");
  return res.json();
}

export async function getFrequencyByRange(start, end) {
  const res = await fetch(
    `http://localhost:8000/frequency/range?start_date=${start}&end_date=${end}`
  );
  if (!res.ok) throw new Error("Failed to fetch frequency range data");
  return res.json();
}

// Journaling APIs
export async function getJournalingByDate(date) {
  const res = await fetch(`http://localhost:8000/journaling?day=${date}`);
  if (!res.ok) throw new Error("Failed to fetch journaling data");
  return res.json();
}

export async function getJournalingByRange(start, end) {
  const res = await fetch(
    `http://localhost:8000/journaling/range?start_date=${start}&end_date=${end}`
  );
  if (!res.ok) throw new Error("Failed to fetch journaling range data");
  return res.json();
}

// Meditation APIs
export async function getMeditationByDate(date) {
  const res = await fetch(`http://localhost:8000/meditation?day=${date}`);
  if (!res.ok) throw new Error("Failed to fetch meditation data");
  return res.json();
}

export async function getMeditationByRange(start, end) {
  const res = await fetch(
    `http://localhost:8000/meditation/range?start_date=${start}&end_date=${end}`
  );
  if (!res.ok) throw new Error("Failed to fetch meditation range data");
  return res.json();
}

// Conversation APIs
export async function getConversationsByDate(date) {
  const res = await fetch(`http://localhost:8000/conversations?day=${date}`);
  if (!res.ok) throw new Error("Failed to fetch conversation data");
  return res.json();
}

export async function getConversationsByRange(start, end) {
  const res = await fetch(
    `http://localhost:8000/conversations/range?start_date=${start}&end_date=${end}`
  );
  if (!res.ok) throw new Error("Failed to fetch conversation range data");
  return res.json();
}

// Legacy function - keeping for backward compatibility
export async function getUserRegistrations() {
  const response = await fetch("http://localhost:8000/registrations");
  if (!response.ok) {
    throw new Error("Failed to fetch user registrations");
  }
  const data = await response.json();
  return data;
}