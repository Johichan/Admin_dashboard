// src/api/frequency_api.js
// Frequency audio API functions with MP3 upload functionality and progress tracking

import { getAuthHeaders } from './login_api';

const API_BASE_URL = "http://127.0.0.1:8000";

// ===== FREQUENCY CATEGORIES =====

/**
 * Get all frequency categories
 * @returns {Promise<Array>} List of categories
 */
export async function freqgetCategories() {
  try {
    console.log("Fetching frequency categories from API...");

    const response = await fetch(`${API_BASE_URL}/frequency-categories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw frequency categories response:", data);

    return data.categories || [];
  } catch (error) {
    console.error("freqgetCategories error:", error);
    return [];
  }
}

// ===== FREQUENCY SUBCATEGORIES =====

/**
 * Get subcategories for a specific frequency category
 * @param {number} categoryId - Category ID
 * @returns {Promise<Array>} List of subcategories
 */
export async function freqgetSubcategories(categoryId) {
  try {
    console.log("Fetching frequency subcategories for category:", categoryId);
    const response = await fetch(`${API_BASE_URL}/frequency-categories/${categoryId}/subcategories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw frequency subcategories response:", data);

    return data.subcategories || [];
  } catch (error) {
    console.error("freqgetSubcategories error:", error);
    throw error;
  }
}

/**
 * Create new frequency subcategory with optional audio upload
 * @param {number} categoryId - Category ID
 * @param {Object} subcategoryData - Subcategory data
 * @param {File|null} audioFile - Optional audio file to upload
 * @param {Function} onProgress - Optional callback for upload progress
 * @returns {Promise<Object>} Created subcategory data
 */
export async function freqcreateSubcategory(categoryId, subcategoryData, audioFile = null, onProgress = null) {
  try {
    console.log("Creating frequency subcategory:", { categoryId, subcategoryData, hasAudio: !!audioFile });
    
    // Create FormData for multipart upload
    const formData = new FormData();
    formData.append('content', subcategoryData.content);
    
    if (subcategoryData.frequency_hz !== undefined) {
      formData.append('frequency_hz', subcategoryData.frequency_hz.toString());
    }
    
    if (audioFile) {
      formData.append('audio_file', audioFile);
    }

    // Get auth headers but exclude Content-Type to let browser set it for FormData
    const authHeaders = getAuthHeaders();
    delete authHeaders['Content-Type'];

    // Use XMLHttpRequest for progress tracking
    if (audioFile && onProgress) {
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
        
        xhr.open('POST', `${API_BASE_URL}/frequency-categories/${categoryId}/subcategories`);
        
        // Add auth headers
        Object.keys(authHeaders).forEach(key => {
          xhr.setRequestHeader(key, authHeaders[key]);
        });
        
        xhr.send(formData);
      });
    }
    
    // Fall back to fetch API if no progress tracking needed
    const response = await fetch(
      `${API_BASE_URL}/frequency-categories/${categoryId}/subcategories`,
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
    console.error("freqcreateSubcategory error:", error);
    throw error;
  }
}

/**
 * Update existing frequency subcategory with optional audio upload
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @param {Object} updateData - Data to update
 * @param {File|null} audioFile - Optional new audio file to upload
 * @param {Function} onProgress - Optional callback for upload progress
 * @returns {Promise<Object>} Updated subcategory data
 */
export async function frequpdateSubcategory(categoryId, subcategoryId, updateData, audioFile = null, onProgress = null) {
  try {
    console.log("Updating frequency subcategory:", { categoryId, subcategoryId, updateData, hasAudio: !!audioFile });
    
    // Create FormData for multipart upload
    const formData = new FormData();
    
    if (updateData.content !== undefined) {
      formData.append('content', updateData.content);
    }
    
    if (updateData.frequency_hz !== undefined) {
      formData.append('frequency_hz', updateData.frequency_hz.toString());
    }
    
    if (audioFile) {
      formData.append('audio_file', audioFile);
    }

    // Get auth headers but exclude Content-Type to let browser set it for FormData
    const authHeaders = getAuthHeaders();
    delete authHeaders['Content-Type'];

    // Use XMLHttpRequest for progress tracking
    if (audioFile && onProgress) {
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
        
        xhr.open('PUT', `${API_BASE_URL}/frequency-categories/${categoryId}/subcategories/${subcategoryId}`);
        
        // Add auth headers
        Object.keys(authHeaders).forEach(key => {
          xhr.setRequestHeader(key, authHeaders[key]);
        });
        
        xhr.send(formData);
      });
    }
    
    // Fall back to fetch API if no progress tracking needed
    const response = await fetch(
      `${API_BASE_URL}/frequency-categories/${categoryId}/subcategories/${subcategoryId}`, 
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
    console.error("frequpdateSubcategory error:", error);
    throw error;
  }
}

/**
 * Delete frequency subcategory
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @returns {Promise<Object>} Deletion response
 */
export async function freqdeleteSubcategory(categoryId, subcategoryId) {
  try {
    console.log("Deleting frequency subcategory:", { categoryId, subcategoryId });
    const response = await fetch(`${API_BASE_URL}/frequency-categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("freqdeleteSubcategory error:", error);
    throw error;
  }
}

/**
 * Validates an audio file for frequency upload
 * @param {File} file - The audio file to validate
 * @returns {Object} Validation result with isValid and errorMessage properties
 */
export function validateFrequencyAudioFile(file) {
  if (!file) {
    return { isValid: true, errorMessage: "" };
  }
  
  // Validate file type
  if (!file.type.startsWith('audio/')) {
    return { 
      isValid: false, 
      errorMessage: "Please select a valid audio file" 
    };
  }
  
  // Validate file size (100MB limit for audio)
  if (file.size > 100 * 1024 * 1024) {
    return { 
      isValid: false, 
      errorMessage: "Audio file must be smaller than 100MB" 
    };
  }
  
  return { isValid: true, errorMessage: "" };
}
