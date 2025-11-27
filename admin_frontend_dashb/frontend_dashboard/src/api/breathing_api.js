// src/api/breathing_api.js
// Breathing exercise API functions with video upload functionality and progress tracking

import { getAuthHeaders } from './login_api';

const API_BASE_URL = "http://127.0.0.1:8000";

// ===== BREATHING CATEGORIES =====

/**
 * Get all breathing categories
 * @returns {Promise<Array>} List of categories
 */
export async function breathgetCategories() {
  try {
    console.log("Fetching breathing categories from API...");

    const response = await fetch(`${API_BASE_URL}/breathing-categories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw breathing categories response:", data);

    return data.categories || [];
  } catch (error) {
    console.error("breathgetCategories error:", error);
    return [];
  }
}

// ===== BREATHING SUBCATEGORIES =====

/**
 * Get subcategories for a specific breathing category
 * @param {number} categoryId - Category ID
 * @returns {Promise<Array>} List of subcategories
 */
export async function breathgetSubcategories(categoryId) {
  try {
    console.log("Fetching breathing subcategories for category:", categoryId);
    const response = await fetch(`${API_BASE_URL}/breathing-categories/${categoryId}/subcategories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw breathing subcategories response:", data);

    return data.subcategories || [];
  } catch (error) {
    console.error("breathgetSubcategories error:", error);
    throw error;
  }
}

/**
 * Create new breathing subcategory with optional video upload
 * @param {number} categoryId - Category ID
 * @param {Object} subcategoryData - Subcategory data
 * @param {File|null} videoFile - Optional video file to upload
 * @param {Function} onProgress - Optional callback for upload progress
 * @returns {Promise<Object>} Created subcategory data
 */
export async function breathcreateSubcategory(categoryId, subcategoryData, videoFile = null, onProgress = null) {
  try {
    console.log("Creating breathing subcategory:", { categoryId, subcategoryData, hasVideo: !!videoFile });
    
    // Create FormData for multipart upload
    const formData = new FormData();
    formData.append('exercise', subcategoryData.exercise);
    
    if (subcategoryData.frequency_hz !== undefined) {
      formData.append('frequency_hz', subcategoryData.frequency_hz.toString());
    }
    
    if (videoFile) {
      formData.append('video_file', videoFile);
    }

    // Get auth headers but exclude Content-Type to let browser set it for FormData
    const authHeaders = getAuthHeaders();
    delete authHeaders['Content-Type'];

    // Use XMLHttpRequest for progress tracking
    if (videoFile && onProgress) {
      return await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            onProgress(percentComplete);
          }
        });
        
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch (e) {
              reject(new Error('Invalid JSON response'));
            }
          } else {
            reject(new Error(`HTTP ${xhr.status}: ${xhr.responseText}`));
          }
        });
        
        xhr.addEventListener('error', () => {
          reject(new Error('Network error occurred'));
        });
        
        xhr.addEventListener('abort', () => {
          reject(new Error('Upload aborted'));
        });
        
        xhr.open('POST', `${API_BASE_URL}/breathing-categories/${categoryId}/subcategories`);
        
        // Add auth headers
        Object.keys(authHeaders).forEach(key => {
          xhr.setRequestHeader(key, authHeaders[key]);
        });
        
        xhr.send(formData);
      });
    }
    
    // Fall back to fetch API if no progress tracking needed
    const response = await fetch(
      `${API_BASE_URL}/breathing-categories/${categoryId}/subcategories`,
      {
        method: "POST",
        headers: authHeaders,
        body: formData,
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("breathcreateSubcategory error:", error);
    throw error;
  }
}

/**
 * Update existing breathing subcategory with optional video upload
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @param {Object} updateData - Data to update
 * @param {File|null} videoFile - Optional new video file to upload
 * @param {Function} onProgress - Optional callback for upload progress
 * @returns {Promise<Object>} Updated subcategory data
 */
export async function breathupdateSubcategory(categoryId, subcategoryId, updateData, videoFile = null, onProgress = null) {
  try {
    console.log("Updating breathing subcategory:", { categoryId, subcategoryId, updateData, hasVideo: !!videoFile });
    
    // Create FormData for multipart upload
    const formData = new FormData();
    
    if (updateData.exercise !== undefined) {
      formData.append('exercise', updateData.exercise);
    }
    
    if (updateData.frequency_hz !== undefined) {
      formData.append('frequency_hz', updateData.frequency_hz.toString());
    }
    
    if (videoFile) {
      formData.append('video_file', videoFile);
    }

    // Get auth headers but exclude Content-Type to let browser set it for FormData
    const authHeaders = getAuthHeaders();
    delete authHeaders['Content-Type'];

    // Use XMLHttpRequest for progress tracking
    if (videoFile && onProgress) {
      return await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            onProgress(percentComplete);
          }
        });
        
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch (e) {
              reject(new Error('Invalid JSON response'));
            }
          } else {
            reject(new Error(`HTTP ${xhr.status}: ${xhr.responseText}`));
          }
        });
        
        xhr.addEventListener('error', () => {
          reject(new Error('Network error occurred'));
        });
        
        xhr.addEventListener('abort', () => {
          reject(new Error('Upload aborted'));
        });
        
        xhr.open('PUT', `${API_BASE_URL}/breathing-categories/${categoryId}/subcategories/${subcategoryId}`);
        
        // Add auth headers
        Object.keys(authHeaders).forEach(key => {
          xhr.setRequestHeader(key, authHeaders[key]);
        });
        
        xhr.send(formData);
      });
    }
    
    // Fall back to fetch API if no progress tracking needed
    const response = await fetch(
      `${API_BASE_URL}/breathing-categories/${categoryId}/subcategories/${subcategoryId}`, 
      {
        method: "PUT",
        headers: authHeaders,
        body: formData,
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("breathupdateSubcategory error:", error);
    throw error;
  }
}

/**
 * Delete breathing subcategory
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @returns {Promise<Object>} Deletion response
 */
export async function breathdeleteSubcategory(categoryId, subcategoryId) {
  try {
    console.log("Deleting breathing subcategory:", { categoryId, subcategoryId });
    const response = await fetch(`${API_BASE_URL}/breathing-categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("breathdeleteSubcategory error:", error);
    throw error;
  }
}

/**
 * Validates a video file for breathing exercise upload
 * @param {File} file - The video file to validate
 * @returns {Object} Validation result with isValid and errorMessage properties
 */
export function validateBreathingVideoFile(file) {
  if (!file) {
    return { isValid: true, errorMessage: "" };
  }
  
  // Validate file type
  if (!file.type.startsWith('video/')) {
    return { 
      isValid: false, 
      errorMessage: "Please select a valid video file" 
    };
  }
  
  // Validate file size (50MB limit)
  if (file.size > 50 * 1024 * 1024) {
    return { 
      isValid: false, 
      errorMessage: "Video file must be smaller than 50MB" 
    };
  }
  
  return { isValid: true, errorMessage: "" };
}
