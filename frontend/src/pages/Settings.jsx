
import { useEffect, useState } from "react";

import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword
} from "../services/authService";

import "./Settings.css";

function Settings() {
  const [profile, setProfile] = useState({
    name: "",
    email: ""
  });

  const [role, setRole] = useState("ADMIN");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Load administrator profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getAdminProfile();

        setProfile({
          name: data.name || "",
          email: data.email || ""
        });

        setRole(data.role || "ADMIN");

      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Profile input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));

    setMessage("");
    setError("");
  };

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const updatedProfile = await updateAdminProfile({
        name: profile.name.trim(),
        email: profile.email.trim()
      });

      setProfile({
        name: updatedProfile.name,
        email: updatedProfile.email
      });

      setMessage("Profile updated successfully!");

    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // Password input changes
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value
    }));

    setPasswordMessage("");
    setPasswordError("");
  };

  // Change administrator password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordSaving(true);
    setPasswordMessage("");
    setPasswordError("");

    if (passwords.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      setPasswordSaving(false);
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("New passwords do not match.");
      setPasswordSaving(false);
      return;
    }

    try {
      await changeAdminPassword(passwords);

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setPasswordMessage("Password changed successfully!");

    } catch (err) {
      setPasswordError(
        err.message || "Unable to change password."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="settings-page">

      <div className="settings-heading">
        <h1>Settings</h1>
        <p>Manage your administrator account and preferences.</p>
      </div>

      {/* Administrator Profile */}
      <div className="settings-card">

        <div className="settings-card-heading">
          <h2>Administrator Profile</h2>
          <p>View and update your profile details.</p>
        </div>

        {loading ? (
          <p>Loading administrator profile...</p>
        ) : (
          <form onSubmit={handleSave}>

            <div className="settings-field">
              <label htmlFor="admin-name">Full Name</label>
              <input
                id="admin-name"
                name="name"
                type="text"
                value={profile.name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="admin-email">Email Address</label>
              <input
                id="admin-email"
                name="email"
                type="email"
                value={profile.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />
            </div>

            {error && (
              <p className="settings-error">{error}</p>
            )}

            {message && (
              <p className="settings-success">{message}</p>
            )}

            <button
              type="submit"
              className="settings-save"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>
        )}

      </div>

      {/* Change Password */}
      <div className="settings-card">

        <div className="settings-card-heading">
          <h2>Change Password</h2>
          <p>
            Update your administrator password to keep your
            account secure.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit}>

          <div className="settings-field">
            <label htmlFor="current-password">
              Current Password
            </label>

            <input
              id="current-password"
              name="currentPassword"
              type="password"
              value={passwords.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="settings-field">
            <label htmlFor="new-password">
              New Password
            </label>

            <input
              id="new-password"
              name="newPassword"
              type="password"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password"
              autoComplete="new-password"
              minLength={8}
              required
            />

            <small className="password-hint">
              Minimum 8 characters.
            </small>
          </div>

          <div className="settings-field">
            <label htmlFor="confirm-password">
              Confirm New Password
            </label>

            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          {passwordError && (
            <p className="settings-error">{passwordError}</p>
          )}

          {passwordMessage && (
            <p className="settings-success">
              {passwordMessage}
            </p>
          )}

          <button
            type="submit"
            className="settings-save"
            disabled={passwordSaving}
          >
            {passwordSaving ? "Updating..." : "Update Password"}
          </button>

        </form>

      </div>

      {/* Account Information */}
      <div className="settings-card account-card">

        <h2>Account Information</h2>

        <div className="account-info">
          <span>Account Role</span>
          <strong>{role}</strong>
        </div>

        <div className="account-info">
          <span>Authentication</span>
          <strong>JWT Secured</strong>
        </div>

        <div className="account-info">
          <span>Account Status</span>
          <strong>Active</strong>
        </div>

      </div>

    </div>
  );
}

export default Settings;
