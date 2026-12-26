
const API_URL = `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? "https://student-management-system-xbw3.onrender.com" : "http://localhost:8080")}/api/auth`;";

// Helper: Handle API responses
async function handleResponse(response, defaultMessage) {
  const responseText = await response.text();

  let data = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    data = { message: responseText };
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      defaultMessage
    );
  }

  return data;
}

// Helper: Save authenticated admin details
function saveAdminSession(data) {
  if (!data.token) {
    throw new Error("Authentication token was not received.");
  }

  localStorage.setItem("token", data.token);

  localStorage.setItem(
    "admin",
    JSON.stringify({
      adminId: data.adminId ?? data.id,
      name: data.name,
      email: data.email,
      role: data.role
    })
  );
}

// Admin Login
export async function loginAdmin(email, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: email.trim(),
      password
    })
  });

  const data = await handleResponse(
    response,
    "Invalid email or password"
  );

  saveAdminSession(data);

  return data;
}

// Admin Registration
export async function registerAdmin(
  name,
  email,
  password,
  confirmPassword
) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim(),
      password,
      confirmPassword
    })
  });

  const data = await handleResponse(
    response,
    "Registration failed. Please try again."
  );

  // Automatically log in after successful registration
  saveAdminSession(data);

  return data;
}

// Get Admin Profile
export async function getAdminProfile() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(`${API_URL}/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await handleResponse(
    response,
    "Unable to fetch administrator profile"
  );

  localStorage.setItem(
    "admin",
    JSON.stringify({
      adminId: data.id,
      name: data.name,
      email: data.email,
      role: data.role
    })
  );

  window.dispatchEvent(
    new Event("adminProfileUpdated")
  );

  return data;
}

// Update Admin Profile
export async function updateAdminProfile(profile) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      name: profile.name,
      email: profile.email
    })
  });

  const data = await handleResponse(
    response,
    "Unable to update profile"
  );

  // Save renewed JWT
  if (data.token) {
    localStorage.setItem("token", data.token);
  }

  // Update admin details
  localStorage.setItem(
    "admin",
    JSON.stringify({
      adminId: data.id,
      name: data.name,
      email: data.email,
      role: data.role
    })
  );

  window.dispatchEvent(
    new Event("adminProfileUpdated")
  );

  return data;
}

// Change Admin Password
export async function changeAdminPassword(passwordData) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(`${API_URL}/password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(passwordData)
  });

  const responseText = await response.text();

  if (!response.ok) {
    let errorMessage =
      responseText || "Unable to change password.";

    try {
      const errorData = JSON.parse(responseText);
      errorMessage =
        errorData.message || errorData.error || errorMessage;
    } catch {
      // Keep original response text.
    }

    throw new Error(errorMessage);
  }

  return responseText;
}

// Admin Logout
export function logoutAdmin() {
  localStorage.removeItem("token");
  localStorage.removeItem("admin");
}

// Get Admin
export function getAdmin() {
  const admin = localStorage.getItem("admin");

  return admin ? JSON.parse(admin) : null;
}

// Check Authentication
export function isAuthenticated() {
  return Boolean(localStorage.getItem("token"));
}
