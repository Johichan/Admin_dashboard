// /src/components/ContentManagement/frequency.jsx
// Frequency audio content management component with enhanced MP3 upload functionality

import React, { useState, useEffect, useCallback, useRef } from "react";
import { 
  freqgetCategories, 
  freqgetSubcategories, 
  freqcreateSubcategory, 
  frequpdateSubcategory, 
  freqdeleteSubcategory,
  validateFrequencyAudioFile 
} from '../../api/frequency_api';
import { canCreateContent, canEditContent, canDeleteContent } from '../../utils/roleUtils';
import { formatDateTime, truncateText } from '../../utils/formatUtils';
import { 
  Plus, FileText, Loader2, Edit3, Trash2, Save, X, Upload, Play, 
  Volume2, AlertCircle, Check, Info, PauseCircle, Radio, Music
} from "lucide-react";

export default function Frequency({ userInfo, onError, onSuccess }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [newFrequency, setNewFrequency] = useState("");
  const [newAudioFile, setNewAudioFile] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editFrequency, setEditFrequency] = useState("");
  const [editAudioFile, setEditAudioFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [audioError, setAudioError] = useState("");
  const [loadingText, setLoadingText] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  // Refs for file inputs to allow clearing
  const newAudioInputRef = useRef(null);
  const editAudioInputRef = useRef(null);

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
      if (newAudioFile && newAudioFile.preview) {
        URL.revokeObjectURL(newAudioFile.preview);
      }
      if (editAudioFile && editAudioFile.preview) {
        URL.revokeObjectURL(editAudioFile.preview);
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
      setLoadingText("Loading frequency categories...");
      const categoriesData = await freqgetCategories();
      setCategories(categoriesData);
      onError("");
      setIsInitialLoad(false);
    } catch (error) {
      console.error("Error fetching frequency categories:", error);
      onError("Failed to load frequency categories");
      setIsInitialLoad(false);
    } finally {
      setLoading(false);
      setLoadingText("");
    }
  };

  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      setLoadingText("Loading frequency audio...");
      const subcategoriesData = await freqgetSubcategories(selectedCategory);
      setSubcategories(subcategoriesData);
      setSelectedSubcategory("");
      onError("");
    } catch (error) {
      console.error("Error fetching frequency subcategories:", error);
      onError("Failed to load frequency audio");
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
    setAudioError("");
    
    const selectedSub = subcategories.find(sub => sub.id.toString() === event.target.value);
    if (selectedSub) {
      setEditContent(selectedSub.content);
      setEditFrequency(selectedSub.frequency_hz || "");
      setEditAudioFile(null);
      
      // Clear file input value
      if (editAudioInputRef.current) {
        editAudioInputRef.current.value = "";
      }
    }
  };

  const resetCreateForm = () => {
    setNewContent("");
    setNewFrequency("");
    setNewAudioFile(null);
    setAudioError("");
    if (newAudioInputRef.current) {
      newAudioInputRef.current.value = "";
    }
  };
  
  const resetEditForm = () => {
    setEditContent("");
    setEditFrequency("");
    setEditAudioFile(null);
    setAudioError("");
    if (editAudioInputRef.current) {
      editAudioInputRef.current.value = "";
    }
  };

  const handleAudioFileChange = (event, isEdit = false) => {
    const file = event.target.files[0];
    
    if (!file) {
      // User canceled file selection
      if (isEdit) {
        setEditAudioFile(null);
      } else {
        setNewAudioFile(null);
      }
      setAudioError("");
      return;
    }
    
    // Validate file type (only audio)
    if (!file.type.startsWith('audio/')) {
      setAudioError("Please select a valid audio file (MP3, WAV, etc.).");
      event.target.value = ""; // Reset input
      return;
    }

    // Clear any previous error
    setAudioError("");
    
    // Store the file
    if (isEdit) {
      setEditAudioFile(file);
    } else {
      setNewAudioFile(file);
    }
  };

  const handleCreateContent = async () => {
    if (!newContent.trim()) {
      onError("Frequency content cannot be empty");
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
    const contentToCreate = newContent.trim();
    const frequencyToCreate = newFrequency;
    const audioToUpload = newAudioFile;
    
    // Immediately show success and close form (optimistic update)
    onSuccess("Frequency audio uploaded successfully! Processing in background...");
    resetCreateForm();
    setShowCreateForm(false);

    // Upload in background without blocking UI
    try {
      const subcategoryData = {
        content: contentToCreate,
      };

      if (frequencyToCreate) {
        subcategoryData.frequency_hz = parseFloat(frequencyToCreate);
      }

      // Fire and forget - upload happens in background
      freqcreateSubcategory(
        selectedCategory,
        subcategoryData,
        audioToUpload
      ).then(() => {
        // Silently refresh the list when done
        fetchSubcategories();
      }).catch((error) => {
        console.error("Background upload error:", error);
        // Optionally show a non-intrusive notification
        onError("Upload completed with errors. Please check the frequency list.");
      });

    } catch (error) {
      console.error("Error initiating upload:", error);
      onError(error.message || "Failed to initiate upload");
    }
  };

  const handleUpdateContent = async () => {
    if (!editContent.trim()) {
      onError("Frequency content cannot be empty");
      return;
    }

    if (!selectedSubcategory) {
      onError("Please select a frequency first");
      return;
    }

    if (!canEdit) {
      onError("You don't have permission to edit content. Admin or SuperAdmin role required.");
      return;
    }

    try {
      setLoading(true);
      setLoadingText("Updating frequency...");
      setUploadProgress(0);
      
      const updateData = {
        content: editContent.trim()
      };
      
      if (editFrequency) {
        updateData.frequency_hz = parseFloat(editFrequency);
      }

      // Use progress callback for uploads
      const result = await frequpdateSubcategory(
        selectedCategory, 
        selectedSubcategory, 
        updateData, 
        editAudioFile,
        (progress) => {
          setUploadProgress(progress);
          if (progress > 0) {
            setLoadingText(`Uploading audio: ${progress}%`);
          }
        }
      );
      
      onSuccess("Frequency content updated successfully!");
      setShowEditForm(false);
      setEditAudioFile(null);
      setAudioError("");
      await fetchSubcategories();
      setSelectedSubcategory(selectedSubcategory);
    } catch (error) {
      console.error("Error updating frequency content:", error);
      if (error.message && error.message.includes("403")) {
        onError("Access denied. Admin or SuperAdmin role required.");
      } else {
        onError(error.message || "Failed to update frequency content");
      }
    } finally {
      setLoading(false);
      setLoadingText("");
      setUploadProgress(0);
    }
  };

  const handleDeleteContent = async () => {
    if (!selectedSubcategory) {
      onError("Please select a frequency first");
      return;
    }

    if (!canDelete) {
      onError("You don't have permission to delete content. Admin or SuperAdmin role required.");
      return;
    }

    try {
      setLoading(true);
      setLoadingText("Deleting frequency...");
      
      await freqdeleteSubcategory(selectedCategory, selectedSubcategory);
      
      onSuccess("Frequency content deleted successfully!");
      setSelectedSubcategory("");
      setConfirmDelete(false);
      setShowEditForm(false);
      await fetchSubcategories();
    } catch (error) {
      console.error("Error deleting frequency content:", error);
      if (error.message && error.message.includes("403")) {
        onError("Access denied. Admin or SuperAdmin role required.");
      } else {
        onError(error.message || "Failed to delete frequency content");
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
          <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-3" />
          <p className="text-gray-700">{loadingText || "Loading..."}</p>
          {uploadProgress > 0 && (
            <div className="w-64 h-2 bg-gray-200 rounded-full mt-3 overflow-hidden">
              <div 
                className="h-full bg-purple-500 rounded-full transition-all duration-300 ease-out"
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
      
      {/* Audio Error Alert */}
      {audioError && (
        <div className="bg-red-50 border border-red-300 rounded-md p-3 flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
          <span>{audioError}</span>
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
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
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
              Select Frequency
            </label>
            <select
              id="subcategory"
              name="subcategory"
              value={selectedSubcategory}
              onChange={handleSubcategoryChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
              disabled={loading || subcategories.length === 0}
            >
              <option value="">-- Select a frequency --</option>
              {subcategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {truncateText(sub.content, 50)}
                </option>
              ))}
            </select>
            {subcategories.length === 0 && !loading && selectedCategory && (
              <p className="mt-1 text-sm text-gray-500">No frequency audio available for this category</p>
            )}
          </div>
        )}
      </div>

      {/* Content Management Section */}
      {selectedCategory && (
        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Frequency Audio Management
            </h3>
            {!showCreateForm && !showEditForm && !confirmDelete && canCreate && (
              <button
                onClick={() => setShowCreateForm(true)}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                Upload New Audio
              </button>
            )}
          </div>

          {/* Selected Subcategory Details */}
          {selectedSubcategoryData && !showCreateForm && !showEditForm && !confirmDelete && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-4">
              <div className="flex items-start justify-between mb-3">
                <h4 className="text-lg font-medium text-purple-900">Selected Frequency</h4>
                {(canEdit || canDelete) && (
                  <div className="flex gap-2">
                    {canEdit && (
                      <button
                        onClick={() => setShowEditForm(true)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-purple-600 text-white text-sm font-medium rounded hover:bg-purple-700"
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
                <p className="text-purple-800 font-medium">{selectedSubcategoryData.content}</p>
                {selectedSubcategoryData.frequency_hz && (
                  <p className="text-sm text-purple-700">
                    <span className="font-medium">Frequency:</span> {selectedSubcategoryData.frequency_hz} Hz
                  </p>
                )}
                {selectedSubcategoryData.audio_url && (
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-purple-600" />
                    <a 
                      href={selectedSubcategoryData.audio_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-purple-600 hover:text-purple-800 underline flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      Listen to Frequency Audio
                    </a>
                  </div>
                )}
                <div className="text-xs text-purple-500 space-y-1">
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
              <h4 className="text-lg font-medium text-gray-900 mb-4">Edit Frequency</h4>
              <div className="space-y-4">
                <div>
                  <label htmlFor="editContent" className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency Content *
                  </label>
                  <textarea
                    id="editContent"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                    rows={3}
                    disabled={loading}
                    placeholder="Enter frequency content or description"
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
                    Optional: Specify the frequency in Hertz (Hz)
                  </p>
                </div>
                <div>
                  <label htmlFor="editAudioFile" className="block text-sm font-medium text-gray-700 mb-2">
                    Replace Audio (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      id="editAudioFile"
                      ref={editAudioInputRef}
                      accept="audio/*"
                      onChange={(e) => handleAudioFileChange(e, true)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                      disabled={loading}
                    />
                  </div>
                  {selectedSubcategoryData.audio_url && !editAudioFile && (
                    <p className="mt-1 text-sm text-gray-600">
                      <Volume2 className="w-3 h-3 inline mr-1" />
                      Current audio: <a href={selectedSubcategoryData.audio_url} target="_blank" rel="noopener noreferrer" className="text-yellow-600 hover:text-yellow-800 underline">Listen</a>
                    </p>
                  )}
                  {editAudioFile && (
                    <p className="mt-1 text-sm text-green-600">
                      <Upload className="w-3 h-3 inline mr-1" />
                      New audio selected: {editAudioFile.name}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum file size: 100MB. Supported formats: MP3, WAV, OGG, AAC, FLAC
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleUpdateContent}
                    disabled={loading || !editContent.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Update Frequency
                  </button>
                  <button
                    onClick={() => {
                      setShowEditForm(false);
                      setEditAudioFile(null);
                      setAudioError("");
                      if (editAudioInputRef.current) {
                        editAudioInputRef.current.value = "";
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
                  <p className="text-sm text-gray-600 mb-2">You are about to delete this frequency:</p>
                  <p className="font-medium text-gray-900">"{selectedSubcategoryData.content}"</p>
                  {selectedSubcategoryData.audio_url && (
                    <p className="text-sm text-gray-500 mt-1">
                      <AlertCircle className="w-3 h-3 inline mr-1 text-red-600" />
                      This will also remove the associated audio file.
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
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Upload New Frequency Audio</h4>
              <div className="space-y-4">
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency Content *
                  </label>
                  <textarea
                    id="content"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Enter frequency content (e.g., 'Love and transformation')"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    rows={3}
                    disabled={loading}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Enter a descriptive title or name for this frequency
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
                    placeholder="e.g., 528.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                    step="0.01"
                    min="0"
                    disabled={loading}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Optional: Specify the frequency in Hertz (Hz)
                  </p>
                </div>
                <div>
                  <label htmlFor="audioFile" className="block text-sm font-medium text-gray-700 mb-2">
                    Audio File (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      id="audioFile"
                      ref={newAudioInputRef}
                      accept="audio/*"
                      onChange={(e) => handleAudioFileChange(e, false)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                      disabled={loading}
                    />
                  </div>
                  {newAudioFile && (
                    <p className="mt-1 text-sm text-green-600">
                      <Upload className="w-3 h-3 inline mr-1" />
                      Selected: {newAudioFile.name}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum file size: 100MB. Supported formats: MP3, WAV, OGG, AAC, FLAC
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleCreateContent}
                    disabled={loading || !newContent.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    Create Frequency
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
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-purple-500 animate-spin" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Loading Content Management</h3>
          <p className="text-gray-600">Please wait while we retrieve your categories...</p>
        </div>
      )}

      {/* Empty State - No Category Selected */}
      {!selectedCategory && !isInitialLoad && (
        <div className="text-center py-12">
          <Radio className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">Select a Category</h3>
          <p className="text-gray-600">
            Choose a category from the dropdown above to start {canCreate ? 'managing' : 'viewing'} frequency audio.
          </p>
        </div>
      )}
    </div>
  );
}