import React, { useState } from 'react';
import { Eye, EyeOff, Shield, Check, X, Mail } from 'lucide-react';
import { createPassword } from '../../api';

const CreatePassword = ({ onBackToLogin, onPasswordCreated }) => {
  const [email, setEmail] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Email validation
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  
  // Password validation rules
  const passwordRequirements = [
    { text: 'At least 8 characters', valid: newPassword.length >= 8 },
    { text: 'One uppercase letter', valid: /[A-Z]/.test(newPassword) },
    { text: 'One lowercase letter', valid: /[a-z]/.test(newPassword) },
    { text: 'One number', valid: /\d/.test(newPassword) },
    { text: 'One special character', valid: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword) }
  ];
  
  const isPasswordValid = passwordRequirements.every(req => req.valid);
  const doPasswordsMatch = newPassword === confirmPassword && newPassword.length > 0;
  const hasTemporaryPassword = temporaryPassword.trim().length > 0;
  const canSubmit = isValidEmail(email) && hasTemporaryPassword && isPasswordValid && doPasswordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await createPassword(email, temporaryPassword, newPassword);
      
      if (response.success) {
        console.log('Password created successfully');
        onPasswordCreated();
      } else {
        setErrorMessage(response.message || 'Failed to create password');
      }
    } catch (error) {
      setErrorMessage(`An error occurred: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Create New Password
          </h1>
          <p className="text-sm text-gray-600">
            Please enter your email and create a secure password for your account
          </p>
        </div>

        {/* Warning Message */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
          <p className="text-sm text-yellow-800">
            Please enter your email address and temporary password provided to you, then create a new secure password for your account.
          </p>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        {/* Temporary Password Input */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <label htmlFor="temporaryPassword" className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Temporary Password
          </label>
          <div className="relative">
            <input
              type={showTemporaryPassword ? 'text' : 'password'}
              id="temporaryPassword"
              value={temporaryPassword}
              onChange={(e) => setTemporaryPassword(e.target.value)}
              placeholder="Enter your temporary password"
              className="w-full pl-4 pr-12 py-3 bg-white border border-gray-300 rounded-md font-mono text-sm text-gray-700 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowTemporaryPassword(!showTemporaryPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showTemporaryPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {/* Temporary Password Validation */}
          {temporaryPassword.length === 0 && (
            <div className="mt-2 flex items-center text-xs">
              <div className="w-3 h-3 rounded-full mr-2 bg-red-500 flex items-center justify-center">
                <X size={8} className="text-white" />
              </div>
              <span className="text-red-600">
                Temporary password is required
              </span>
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Address */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
              />
            </div>
            {/* Email Validation Indicator */}
            {email.length > 0 && (
              <div className="mt-2 flex items-center text-xs">
                <div className={`w-3 h-3 rounded-full mr-2 flex items-center justify-center ${
                  isValidEmail(email) ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  {isValidEmail(email) ? <Check size={8} className="text-white" /> : <X size={8} className="text-white" />}
                </div>
                <span className={isValidEmail(email) ? 'text-green-600' : 'text-red-600'}>
                  {isValidEmail(email) ? 'Valid email address' : 'Please enter a valid email address'}
                </span>
              </div>
            )}
          </div>
          {/* New Password */}
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter your new password"
                className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            
            {/* Password Requirements */}
            {newPassword.length > 0 && (
              <div className="mt-3 space-y-2">
                {passwordRequirements.map((requirement, index) => (
                  <div key={index} className="flex items-center text-xs">
                    <div className={`w-3 h-3 rounded-full mr-2 flex items-center justify-center ${
                      requirement.valid ? 'bg-green-500' : 'bg-gray-300'
                    }`}>
                      {requirement.valid && <Check size={8} className="text-white" />}
                    </div>
                    <span className={requirement.valid ? 'text-green-600' : 'text-gray-500'}>
                      {requirement.text}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
                className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            
            {/* Password Match Indicator */}
            {confirmPassword.length > 0 && (
              <div className="mt-2 flex items-center text-xs">
                <div className={`w-3 h-3 rounded-full mr-2 flex items-center justify-center ${
                  doPasswordsMatch ? 'bg-green-500' : 'bg-red-500'
                }`}>
                  {doPasswordsMatch ? <Check size={8} className="text-white" /> : <X size={8} className="text-white" />}
                </div>
                <span className={doPasswordsMatch ? 'text-green-600' : 'text-red-600'}>
                  {doPasswordsMatch ? 'Passwords match' : 'Passwords do not match'}
                </span>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!canSubmit || isLoading}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-all duration-200 ${
              canSubmit && !isLoading
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 hover:shadow-lg transform hover:-translate-y-0.5'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {isLoading ? 'Creating Password...' : 'Create Password'}
          </button>
        </form>

        {/* Back to Login */}
        <div className="text-center mt-6">
          <button 
            onClick={onBackToLogin}
            className="text-sm text-cyan-600 hover:text-cyan-700 font-medium"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePassword;