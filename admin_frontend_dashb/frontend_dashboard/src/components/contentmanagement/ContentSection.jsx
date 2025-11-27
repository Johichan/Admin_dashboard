import React, { useState, useEffect } from "react";
import { 
  Plus, FileText, Edit3, Trash2, Save, X, Loader2, Check, AlertCircle 
} from "lucide-react";

export default function ContentSection({
  sectionName,
  colorScheme,
  userInfo,
  categories,
  selectedCategory,
  setSelectedCategory,
  subcategories,
  loading,
  error,
  successMessage,
  setError,
  setSuccessMessage,
  onCreateContent,
  onUpdateContent,
  onDeleteContent
}) {
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [editContent, setEditContent] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Color scheme mapping for proper styling - lighter, more vibrant colors
  const colorMap = {
    green: {
      bg: '#d1fae5',        // light mint green background
      border: '#6ee7b7',    // soft green border
      text: '#047857',      // emerald text
      button: '#10b981',    // bright emerald button
      buttonHover: '#059669' // darker emerald on hover
    },
    blue: {
      bg: '#dbeafe',        // light sky blue background
      border: '#93c5fd',    // soft blue border
      text: '#1d4ed8',      // bright blue text
      button: '#3b82f6',    // vibrant blue button
      buttonHover: '#2563eb' // darker blue on hover
    },
    purple: {
      bg: '#f3e8ff',        // light lavender background
      border: '#d8b4fe',    // soft purple border
      text: '#7c3aed',      // vibrant purple text
      button: '#a855f7',    // bright purple button
      buttonHover: '#9333ea' // darker purple on hover
    }
  };

  const colors = colorMap[colorScheme] || colorMap.green;

  // Clear messages after 3 seconds
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError("");
        setSuccessMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage, setError, setSuccessMessage]);

  // Handle category selection
  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
    setSelectedSubcategory("");
    setShowCreateForm(false);
    setShowEditForm(false);
    setNewContent("");
    setEditContent("");
    setConfirmDelete(false);
  };

  // Handle subcategory selection
  const handleSubcategoryChange = (event) => {
    setSelectedSubcategory(event.target.value);
    setShowCreateForm(false);
    setShowEditForm(false);
    setConfirmDelete(false);
    
    // Set edit content to current content when subcategory is selected
    const selectedSub = subcategories.find(sub => sub.id.toString() === event.target.value);
    if (selectedSub) {
      setEditContent(selectedSub.content);
    }
  };

  // Handle creating new subcategory content
  const handleCreateContent = async () => {
    if (!newContent.trim()) {
      setError("Content cannot be empty");
      return;
    }

    if (!selectedCategory) {
      setError("Please select a category first");
      return;
    }

    if (!userInfo.can_create) {
      setError("You don't have permission to create content. Admin or SuperAdmin role required.");
      return;
    }

    const result = await onCreateContent(newContent);
    if (result.success) {
      setNewContent("");
      setShowCreateForm(false);
    }
  };

  // Handle updating subcategory content
  const handleUpdateContent = async () => {
    if (!editContent.trim()) {
      setError("Content cannot be empty");
      return;
    }

    if (!selectedSubcategory) {
      setError("Please select a subcategory first");
      return;
    }

    if (!userInfo.can_edit) {
      setError("You don't have permission to edit content. Admin or SuperAdmin role required.");
      return;
    }

    const result = await onUpdateContent(selectedSubcategory, editContent);
    if (result.success) {
      setShowEditForm(false);
      // Keep the same subcategory selected after update
      setSelectedSubcategory(selectedSubcategory);
    }
  };

  // Handle deleting subcategory content
  const handleDeleteContent = async () => {
    if (!selectedSubcategory) {
      setError("Please select a subcategory first");
      return;
    }

    if (!userInfo.can_delete) {
      setError("You don't have permission to delete content. Admin or SuperAdmin role required.");
      return;
    }

    const result = await onDeleteContent(selectedSubcategory);
    if (result.success) {
      setSelectedSubcategory("");
      setConfirmDelete(false);
      setShowEditForm(false);
    }
  };

  const handleCancelCreate = () => {
    setShowCreateForm(false);
    setNewContent("");
  };

  const handleCancelEdit = () => {
    setShowEditForm(false);
    const selectedSub = subcategories.find(sub => sub.id.toString() === selectedSubcategory);
    if (selectedSub) {
      setEditContent(selectedSub.content);
    }
  };

  const handleStartEdit = () => {
    setShowEditForm(true);
    setShowCreateForm(false);
    setConfirmDelete(false);
  };

  const handleStartDelete = () => {
    setConfirmDelete(true);
    setShowEditForm(false);
    setShowCreateForm(false);
  };

  const handleCancelDelete = () => {
    setConfirmDelete(false);
  };

  // Find selected subcategory data
  const selectedSubcategoryData = subcategories.find(sub => sub.id.toString() === selectedSubcategory);

  return (
    <div className="space-y-6">
      {/* Cascading Dropdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Category Dropdown */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
            Select Category
          </label>
          <select
            id="category"
            name="category"
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            <option value="">-- Select a category --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Subcategory Dropdown - Shows when category is selected */}
        {selectedCategory && (
          <div>
            <label htmlFor="subcategory" className="block text-sm font-medium text-gray-700 mb-2">
              Select Subcategory
            </label>
            <select
              id="subcategory"
              name="subcategory"
              value={selectedSubcategory}
              onChange={handleSubcategoryChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              disabled={loading || subcategories.length === 0}
            >
              <option value="">-- Select a subcategory --</option>
              {subcategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.content.length > 50 ? `${sub.content.substring(0, 50)}...` : sub.content}
                </option>
              ))}
            </select>
            {subcategories.length === 0 && !loading && (
              <p className="mt-1 text-sm text-gray-500">No content available for this category</p>
            )}
          </div>
        )}
      </div>

      {/* Content Management Section */}
      {selectedCategory && (
        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Content Management
            </h3>
            {/* Only show Create button if user has permission */}
            {!showCreateForm && !showEditForm && !confirmDelete && userInfo.can_create && (
              <button
                onClick={() => setShowCreateForm(true)}
                disabled={loading}
                style={{
                  backgroundColor: colors.button,
                }}
                onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = colors.buttonHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.button)}
                className="inline-flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 transition-all"
              >
                <Plus className="w-4 h-4" />
                Create New {sectionName}
              </button>
            )}
          </div>

          {/* Show Selected Subcategory Details with Edit/Delete Options */}
          {selectedSubcategoryData && !showCreateForm && !showEditForm && !confirmDelete && (
            <div 
              style={{
                backgroundColor: colors.bg,
                borderColor: colors.border,
              }}
              className="border rounded-lg p-6 mb-4"
            >
              <div className="flex items-start justify-between mb-3">
                <h4 style={{ color: colors.text }} className="text-lg font-medium">
                  Selected {sectionName}
                </h4>
                {/* Only show Edit/Delete buttons if user has permission */}
                {(userInfo.can_edit || userInfo.can_delete) && (
                  <div className="flex gap-2">
                    {userInfo.can_edit && (
                      <button
                        onClick={handleStartEdit}
                        style={{ backgroundColor: colors.button }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.buttonHover)}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.button)}
                        className="inline-flex items-center gap-1 px-3 py-1 text-white text-sm font-medium rounded hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    )}
                    {userInfo.can_delete && (
                      <button
                        onClick={handleStartDelete}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <p style={{ color: colors.text }} className="font-medium">
                  {selectedSubcategoryData.content}
                </p>
                <p style={{ color: colors.text, opacity: 0.7 }} className="text-xs">
                  Created: {new Date(selectedSubcategoryData.created_at).toLocaleDateString()}
                  {selectedSubcategoryData.created_by && ` by ${selectedSubcategoryData.created_by}`}
                </p>
              </div>
            </div>
          )}

          {/* Edit Form */}
          {showEditForm && selectedSubcategoryData && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Edit {sectionName}</h4>
              <div className="space-y-4">
                <div>
                  <label htmlFor="editContent" className="block text-sm font-medium text-gray-700 mb-2">
                    {sectionName} Content *
                  </label>
                  <textarea
                    id="editContent"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    rows={3}
                    disabled={loading}
                  />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleUpdateContent}
                    disabled={loading || !editContent.trim() || editContent === selectedSubcategoryData.content}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 disabled:opacity-50"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <Save className="w-4 h-4" />
                    Update {sectionName}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Delete Confirmation */}
          {confirmDelete && selectedSubcategoryData && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-medium text-red-900 mb-4">Confirm Delete</h4>
              <div className="space-y-4">
                <div className="bg-white p-4 rounded border">
                  <p className="text-sm text-gray-600 mb-2">You are about to delete this {sectionName.toLowerCase()}:</p>
                  <p className="font-medium text-gray-900">"{selectedSubcategoryData.content}"</p>
                </div>
                <p className="text-red-700 text-sm">This action cannot be undone.</p>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleDeleteContent}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <Trash2 className="w-4 h-4" />
                    Delete Permanently
                  </button>
                  <button
                    onClick={handleCancelDelete}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Create Content Form */}
          {showCreateForm && (
            <div 
              style={{
                backgroundColor: colors.bg,
                borderColor: colors.border,
              }}
              className="border rounded-lg p-6 mb-6"
            >
              <h4 className="text-lg font-medium text-gray-900 mb-4">Create New {sectionName}</h4>
              <div className="space-y-4">
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                    {sectionName} Content *
                  </label>
                  <textarea
                    id="content"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder={`Enter ${sectionName.toLowerCase()} content...`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    rows={3}
                    disabled={loading}
                  />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleCreateContent}
                    disabled={loading || !newContent.trim()}
                    style={{ backgroundColor: colors.button }}
                    onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = colors.buttonHover)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.button)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <Plus className="w-4 h-4" />
                    Create {sectionName}
                  </button>
                  <button
                    onClick={handleCancelCreate}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Show message when no category is selected */}
      {!selectedCategory && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Select a Category</h3>
          <p className="text-gray-600">
            Choose a category from the dropdown above to start {userInfo.can_create ? 'managing' : 'viewing'} {sectionName.toLowerCase()} content.
          </p>
        </div>
      )}
    </div>
  );
}