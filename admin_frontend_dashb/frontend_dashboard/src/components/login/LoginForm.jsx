import { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, Shield } from "lucide-react";
import { loginUser } from "../../api";

export default function LoginForm({ onLoginSuccess, onCreatePassword }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // ✅ Reset state whenever component mounts (on refresh)
  useEffect(() => {
    setEmail("");
    setPassword("");
    setRememberMe(false);
    setErrorMessage("");
    setShowPassword(false);
  }, []);

const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      const data = await loginUser(email, password);
      console.log("🔍 Login response data:", data);

      if (data.success) {
        // ✅ Store user role
        localStorage.setItem("role", data.role);

        // ✅ Always save JWT to "access_token" (the key used in api.js)
        if (data.access_token) {
          localStorage.setItem("access_token", data.access_token);
          console.log("✅ JWT token stored:", data.access_token.substring(0, 20) + "...");
        } else if (data.token) {
          localStorage.setItem("access_token", data.token);
          console.log("✅ JWT token stored (fallback):", data.token.substring(0, 20) + "...");
        } else {
          console.warn("❌ No JWT token found in login response!", data);
        }

        // ✅ Store other user info
        // ✅ Always prefer username
        if (data.username) {
          localStorage.setItem("username", data.username);
        } else if (data.email) {
          // fallback
          localStorage.setItem("username", data.email);
        }

        // Notify parent component of successful login
        onLoginSuccess(data.email, data.role);
      } else {
        setErrorMessage("Invalid credentials");
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      setErrorMessage("Server error: " + error.message);
    }
  };


  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center">
            <Shield className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h1>
          <p className="text-gray-600">Please sign in to your account</p>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="mb-4 text-red-600 text-sm text-center">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          autoComplete="off"   // ✅ prevent browser autofill
          className="space-y-6"
        >
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                placeholder="Enter your email"
                autoComplete="off"   // ✅ disable autofill
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                placeholder="Enter your password"
                autoComplete="new-password"   // ✅ stop saved password autofill
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-cyan-600 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Remember me</span>
            </label>
            <a href="#" className="text-sm text-cyan-600 hover:underline">
              Forgot password?
            </a>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-3 px-4 rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-600"
          >
            Sign In
          </button>
        </form>

        {/* Sign Up */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <button 
              onClick={onCreatePassword}
              className="text-cyan-600 hover:underline cursor-pointer"
            >
              create password
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}