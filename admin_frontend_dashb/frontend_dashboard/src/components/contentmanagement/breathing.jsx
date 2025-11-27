// /src/components/ContentManagement/breathing.jsx
// Breathing exercise content management component with enhanced video upload functionality

import React, { useState, useEffect, useCallback, useRef } from "react";
import { 
  breathgetCategories, 
  breathgetSubcategories, 
  breathcreateSubcategory, 
  breathupdateSubcategory, 
  breathdeleteSubcategory,
  validateBreathingVideoFile 
} from '../../api/breathing_api';
import { canCreateContent, canEditContent, canDeleteContent } from '../../utils/roleUtils';
import { formatDateTime, truncateText } from '../../utils/formatUtils';
import { 
  Plus, FileText, Loader2, Edit3, Trash2, Save, X, Upload, Play, 
  Video, AlertCircle, Check, Info, PauseCircle, Wind
} from "lucide-react";

export default function Breathing({ userInfo, onError, onSuccess }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [newExercise, setNewExercise] = useState("");
  const [newFrequency, setNewFrequency] = useState("");
  const [newVideoFile, setNewVideoFile] = useState(null);
  const [editExercise, setEditExercise] = useState("");
  const [editFrequency, setEditFrequency] = useState("");
  const [editVideoFile, setEditVideoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoError, setVideoError] = useState("");
  const [loadingText, setLoadingText] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  // Refs for file inputs to allow clearing
  const newVideoInputRef = useRef(null);
  const editVideoInputRef = useRef(null);

  // Check permissions
  const canCreate = canCreateContent(userInfo);
  const canEdit = canEditContent(userInfo);
  const canDelete = canDeleteContent(userInfo);

  useEffect(() => {
    // Initial load of categories
    fetchCategories();
    
    // Cleanup function
    return () => {
      // Reset any file object URLs to prevent memory leaks
      if (newVideoFile && newVideoFile.preview) {
        URL.revokeObjectURL(newVideoFile.preview);
      }
      if (editVideoFile && editVideoFile.preview) {
        URL.revokeObjectURL(editVideoFile.preview);
      }
    };
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchSubcategories();
    } else {
      setSubcategories([]);
      setSelectedSubcategory("");
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      setIsInitialLoad(true);
      setLoading(true);
      setLoadingText("Loading breathing categories...");
      const categoriesData = await breathgetCategories();
      setCategories(categoriesData);
      onError("");
      setIsInitialLoad(false);
    } catch (error) {
      console.error("Error fetching breathing categories:", error);
      onError("Failed to load breathing categories");
      setIsInitialLoad(false);
    } finally {
      setLoading(false);
      setLoadingText("");
    }
  };

  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      setLoadingText("Loading breathing exercises...");
      const subcategoriesData = await breathgetSubcategories(selectedCategory);
      setSubcategories(subcategoriesData);
      setSelectedSubcategory("");
      onError("");
    } catch (error) {
      console.error("Error fetching breathing subcategories:", error);
      onError("Failed to load breathing exercises");
    } finally {
      setLoading(false);
      setLoadingText("");
    }
  };

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
    setSelectedSubcategory("");
    setShowCreateForm(false);
    setShowEditForm(false);
    resetCreateForm();
    resetEditForm();
    setConfirmDelete(false);
  };

  const handleSubcategoryChange = (event) => {
    setSelectedSubcategory(event.target.value);
    setShowCreateForm(false);
    setShowEditForm(false);
    setConfirmDelete(false);
    setVideoError("");
    
    const selectedSub = subcategories.find(sub => sub.id.toString() === event.target.value);
    if (selectedSub) {
      setEditExercise(selectedSub.exercise);
      setEditFrequency(selectedSub.frequency_hz || "");
      setEditVideoFile(null);
      
      // Clear file input value
      if (editVideoInputRef.current) {
        editVideoInputRef.current.value = "";
      }
    }
  };

  const resetCreateForm = () => {
    setNewExercise("");
    setNewFrequency("");
    setNewVideoFile(null);
    setVideoError("");
    if (newVideoInputRef.current) {
      newVideoInputRef.current.value = "";
    }
  };
  
  const resetEditForm = () => {
    setEditExercise("");
    setEditFrequency("");
    setEditVideoFile(null);
    setVideoError("");
    if (editVideoInputRef.current) {
      editVideoInputRef.current.value = "";
    }
  };

  const handleVideoFileChange = (event, isEdit = false) => {
    const file = event.target.files[0];
    
    if (!file) {
      // User canceled file selection
      if (isEdit) {
        setEditVideoFile(null);
      } else {
        setNewVideoFile(null);
      }
      setVideoError("");
      return;
    }
    
    // Validate file type (only video)
    if (!file.type.startsWith('video/')) {
      setVideoError("Please select a valid video file.");
      event.target.value = ""; // Reset input
      return;
    }

    // Clear any previous error
    setVideoError("");
    
    // Store the file
    if (isEdit) {
      setEditVideoFile(file);
    } else {
      setNewVideoFile(file);
    }
  };

  const handleCreateContent = async () => {
    if (!newExercise.trim()) {
      onError("Exercise name cannot be empty");
      return;
    }

    if (!selectedCategory) {
      onError("Please select a category first");
      return;
    }

    if (!canCreate) {
      onError("You don't have permission to create content. Admin or SuperAdmin role required.");
      return;
    }

    // Store the data before clearing the form
    const exerciseToCreate = newExercise.trim();
    const frequencyToCreate = newFrequency;
    const videoToUpload = newVideoFile;
    
    // Immediately show success and close form (optimistic update)
    onSuccess("Breathing exercise uploaded successfully! Processing in background...");
    resetCreateForm();
    setShowCreateForm(false);

    // Upload in background without blocking UI
    try {
      const subcategoryData = {
        exercise: exerciseToCreate,
      };

      if (frequencyToCreate) {
        subcategoryData.frequency_hz = parseFloat(frequencyToCreate);
      }

      // Fire and forget - upload happens in background
      breathcreateSubcategory(
        selectedCategory,
        subcategoryData,
        videoToUpload
      ).then(() => {
        // Silently refresh the list when done
        fetchSubcategories();
      }).catch((error) => {
        console.error("Background upload error:", error);
        // Optionally show a non-intrusive notification
        onError("Upload completed with errors. Please check the breathing exercise list.");
      });

    } catch (error) {
      console.error("Error initiating upload:", error);
      onError(error.message || "Failed to initiate upload");
    }
  };

  const handleUpdateContent = async () => {
    if (!editExercise.trim()) {
      onError("Exercise name cannot be empty");
      return;
    }

    if (!selectedSubcategory) {
      onError("Please select a breathing exercise first");
      return;
    }

    if (!canEdit) {
      onError("You don't have permission to edit content. Admin or SuperAdmin role required.");
      return;
    }

    try {
      setLoading(true);
      setLoadingText("Updating breathing exercise...");
      setUploadProgress(0);
      
      const updateData = {
        exercise: editExercise.trim()
      };
      
      if (editFrequency) {
        updateData.frequency_hz = parseFloat(editFrequency);
      }

      // Use progress callback for uploads
      const result = await breathupdateSubcategory(
        selectedCategory, 
        selectedSubcategory, 
        updateData, 
        editVideoFile,
        (progress) => {
          setUploadProgress(progress);
          if (progress > 0) {
            setLoadingText(`Uploading video: ${progress}%`);
          }
        }
      );
      
      onSuccess("Breathing exercise updated successfully!");
      setShowEditForm(false);
      setEditVideoFile(null);
      setVideoError("");
      await fetchSubcategories();
      setSelectedSubcategory(selectedSubcategory);
    } catch (error) {
      console.error("Error updating breathing exercise:", error);
      if (error.message && error.message.includes("403")) {
        onError("Access denied. Admin or SuperAdmin role required.");
      } else {
        onError(error.message || "Failed to update breathing exercise");
      }
    } finally {
      setLoading(false);
      setLoadingText("");
      setUploadProgress(0);
    }
  };

  const handleDeleteContent = async () => {
    if (!selectedSubcategory) {
      onError("Please select a breathing exercise first");
      return;
    }

    if (!canDelete) {
      onError("You don't have permission to delete content. Admin or SuperAdmin role required.");
      return;
    }

    try {
      setLoading(true);
      setLoadingText("Deleting breathing exercise...");
      
      await breathdeleteSubcategory(selectedCategory, selectedSubcategory);
      
      onSuccess("Breathing exercise deleted successfully!");
      setSelectedSubcategory("");
      setConfirmDelete(false);
      setShowEditForm(false);
      await fetchSubcategories();
    } catch (error) {
      console.error("Error deleting breathing exercise:", error);
      if (error.message && error.message.includes("403")) {
        onError("Access denied. Admin or SuperAdmin role required.");
      } else {
        onError(error.message || "Failed to delete breathing exercise");
      }
    } finally {
      setLoading(false);
      setLoadingText("");
    }
  };

  const selectedCategoryData = categories.find(cat => cat.id.toString() === selectedCategory);
  const selectedSubcategoryData = subcategories.find(sub => sub.id.toString() === selectedSubcategory);

  // Loading overlay
  const renderLoadingOverlay = () => {
    if (!loading) return null;
    
    return (
      <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
        <div className="bg-white p-5 rounded-lg shadow-lg flex flex-col items-center">
          <Loader2 className="w-10 h-10 text-cyan-500 animate-spin mb-3" />
          <p className="text-gray-700">{loadingText || "Loading..."}</p>
          {uploadProgress > 0 && (
            <div className="w-64 h-2 bg-gray-200 rounded-full mt-3 overflow-hidden">
              <div 
                className="h-full bg-cyan-500 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {renderLoadingOverlay()}
      
      {/* Video Error Alert */}
      {videoError && (
        <div className="bg-red-50 border border-red-300 rounded-md p-3 flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
          <span>{videoError}</span>
        </div>
      )}
      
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
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm"
            disabled={loading}
          >
            <option value="">-- Select a category --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Subcategory Dropdown */}
        {selectedCategory && (
          <div>
            <label htmlFor="subcategory" className="block text-sm font-medium text-gray-700 mb-2">
              Select Breathing Exercise
            </label>
            <select
              id="subcategory"
              name="subcategory"
              value={selectedSubcategory}
              onChange={handleSubcategoryChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 sm:text-sm"
              disabled={loading || subcategories.length === 0}
            >
              <option value="">-- Select a breathing exercise --</option>
              {subcategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {truncateText(sub.exercise, 50)}
                </option>
              ))}
            </select>
            {subcategories.length === 0 && !loading && selectedCategory && (
              <p className="mt-1 text-sm text-gray-500">No breathing exercises available for this category</p>
            )}
          </div>
        )}
      </div>

      {/* Content Management Section */}
      {selectedCategory && (
        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Breathing Exercise Management
            </h3>
            {!showCreateForm && !showEditForm && !confirmDelete && canCreate && (
              <button
                onClick={() => setShowCreateForm(true)}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white text-sm font-medium rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                Upload New Exercise
              </button>
            )}
          </div>

          {/* Selected Subcategory Details */}
          {selectedSubcategoryData && !showCreateForm && !showEditForm && !confirmDelete && (
            <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-6 mb-4">
              <div className="flex items-start justify-between mb-3">
                <h4 className="text-lg font-medium text-cyan-900">Selected Breathing Exercise</h4>
                {(canEdit || canDelete) && (
                  <div className="flex gap-2">
                    {canEdit && (
                      <button
                        onClick={() => setShowEditForm(true)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-cyan-600 text-white text-sm font-medium rounded hover:bg-cyan-700"
                        disabled={loading}
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700"
                        disabled={loading}
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <p className="text-cyan-800 font-medium">{selectedSubcategoryData.exercise}</p>
                {selectedSubcategoryData.frequency_hz && (
                  <p className="text-sm text-cyan-700">
                    <span className="font-medium">Frequency:</span> {selectedSubcategoryData.frequency_hz} Hz
                  </p>
                )}
                {selectedSubcategoryData.video_url && (
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-cyan-600" />
                    <a 
                      href={selectedSubcategoryData.video_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-cyan-600 hover:text-cyan-800 underline flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      View Exercise Video
                    </a>
                  </div>
                )}
                <div className="text-xs text-cyan-500 space-y-1">
                  <p>
                    Created: {formatDateTime(selectedSubcategoryData.created_at)}
                    {selectedSubcategoryData.created_by && ` by ${selectedSubcategoryData.created_by}`}
                  </p>
                  {selectedSubcategoryData.updated_at && 
                   selectedSubcategoryData.created_at !== selectedSubcategoryData.updated_at && (
                    <p>
                      Last updated: {formatDateTime(selectedSubcategoryData.updated_at)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Edit Form */}
          {showEditForm && selectedSubcategoryData && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Edit Breathing Exercise</h4>
              <div className="space-y-4">
                <div>
                  <label htmlFor="editExercise" className="block text-sm font-medium text-gray-700 mb-2">
                    Exercise Name *
                  </label>
                  <textarea
                    id="editExercise"
                    value={editExercise}
                    onChange={(e) => setEditExercise(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    rows={3}
                    disabled={loading}
                    placeholder="Enter breathing exercise name or description"
                  />
                </div>
                <div>
                  <label htmlFor="editFrequency" className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency (Hz)
                  </label>
                  <input
                    type="number"
                    id="editFrequency"
                    value={editFrequency}
                    onChange={(e) => setEditFrequency(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    step="0.01"
                    min="0"
                    disabled={loading}
                    placeholder="e.g., 432.00"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Optional: Specify the breathing exercise frequency in Hertz (Hz)
                  </p>
                </div>
                <div>
                  <label htmlFor="editVideoFile" className="block text-sm font-medium text-gray-700 mb-2">
                    Replace Video (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      id="editVideoFile"
                      ref={editVideoInputRef}
                      accept="video/*"
                      onChange={(e) => handleVideoFileChange(e, true)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                      disabled={loading}
                    />
                  </div>
                  {selectedSubcategoryData.video_url && !editVideoFile && (
                    <p className="mt-1 text-sm text-gray-600">
                      <Video className="w-3 h-3 inline mr-1" />
                      Current video: <a href={selectedSubcategoryData.video_url} target="_blank" rel="noopener noreferrer" className="text-yellow-600 hover:text-yellow-800 underline">View</a>
                    </p>
                  )}
                  {editVideoFile && (
                    <p className="mt-1 text-sm text-green-600">
                      <Upload className="w-3 h-3 inline mr-1" />
                      New video selected: {editVideoFile.name}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum file size: 50MB. Supported formats: MP4, WebM, AVI, MOV
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleUpdateContent}
                    disabled={loading || !editExercise.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Update Exercise
                  </button>
                  <button
                    onClick={() => {
                      setShowEditForm(false);
                      setEditVideoFile(null);
                      setVideoError("");
                      if (editVideoInputRef.current) {
                        editVideoInputRef.current.value = "";
                      }
                    }}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700"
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
                  <p className="text-sm text-gray-600 mb-2">You are about to delete this breathing exercise:</p>
                  <p className="font-medium text-gray-900">"{selectedSubcategoryData.exercise}"</p>
                  {selectedSubcategoryData.video_url && (
                    <p className="text-sm text-gray-500 mt-1">
                      <AlertCircle className="w-3 h-3 inline mr-1 text-red-600" />
                      This will also remove the associated video.
                    </p>
                  )}
                </div>
                <p className="text-red-700 text-sm font-medium">This action cannot be undone.</p>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleDeleteContent}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                    Delete Permanently
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700"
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
            <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Upload New Breathing Exercise</h4>
              <div className="space-y-4">
                <div>
                  <label htmlFor="exercise" className="block text-sm font-medium text-gray-700 mb-2">
                    Exercise Name *
                  </label>
                  <textarea
                    id="exercise"
                    value={newExercise}
                    onChange={(e) => setNewExercise(e.target.value)}
                    placeholder="Enter breathing exercise name (e.g., '4-7-8 Breathing')"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
                    rows={3}
                    disabled={loading}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Enter a descriptive name for this breathing exercise
                  </p>
                </div>
                <div>
                  <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency (Hz)
                  </label>
                  <input
                    type="number"
                    id="frequency"
                    value={newFrequency}
                    onChange={(e) => setNewFrequency(e.target.value)}
                    placeholder="e.g., 432.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
                    step="0.01"
                    min="0"
                    disabled={loading}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Optional: Specify the breathing exercise frequency in Hertz (Hz)
                  </p>
                </div>
                <div>
                  <label htmlFor="videoFile" className="block text-sm font-medium text-gray-700 mb-2">
                    Video File (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      id="videoFile"
                      ref={newVideoInputRef}
                      accept="video/*"
                      onChange={(e) => handleVideoFileChange(e, false)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
                      disabled={loading}
                    />
                  </div>
                  {newVideoFile && (
                    <p className="mt-1 text-sm text-green-600">
                      <Upload className="w-3 h-3 inline mr-1" />
                      Selected: {newVideoFile.name}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum file size: 50MB. Supported formats: MP4, WebM, AVI, MOV
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleCreateContent}
                    disabled={loading || !newExercise.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white text-sm font-medium rounded-md hover:bg-cyan-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    Create Exercise
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      resetCreateForm();
                    }}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700"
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

      {/* Initial Loading State */}
      {isInitialLoad && (
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-cyan-500 animate-spin" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Loading Content Management</h3>
          <p className="text-gray-600">Please wait while we retrieve your categories...</p>
        </div>
      )}

      {/* Empty State - No Category Selected */}
      {!selectedCategory && !isInitialLoad && (
        <div className="text-center py-12">
          <Wind className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Select a Category</h3>
          <p className="text-gray-600">
            Choose a category from the dropdown above to start {canCreate ? 'managing' : 'viewing'} breathing exercises.
          </p>
        </div>
      )}
    </div>
  );
}