// src/api/manifestation_api.js
// Manifestation API functions following the exact same pattern as affirmations

import { getAuthHeaders } from './login_api';

const API_BASE_URL = "http://127.0.0.1:8000";

// ===== MANIFESTATION CATEGORIES =====

/**
 * Get all manifestation categories
 * @returns {Promise<Array>} List of categories
 */
export async function manifestgetCategories() {
  try {
    console.log("Fetching manifestation categories from API...");

    const response = await fetch(`${API_BASE_URL}/manifestation-categories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw manifestation categories response:", data);

    return data.categories || [];
  } catch (error) {
    console.error("manifestgetCategories error:", error);
    return [];
  }
}

// ===== MANIFESTATION SUBCATEGORIES =====

/**
 * Get subcategories for a specific manifestation category
 * @param {number} categoryId - Category ID
 * @returns {Promise<Array>} List of subcategories
 */
export async function manifestgetSubcategories(categoryId) {
  try {
    console.log("Fetching manifestation subcategories for category:", categoryId);
    const response = await fetch(`${API_BASE_URL}/manifestation-categories/${categoryId}/subcategories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw manifestation subcategories response:", data);

    return data.subcategories || [];
  } catch (error) {
    console.error("manifestgetSubcategories error:", error);
    throw error;
  }
}

/**
 * Create new manifestation subcategory
 * @param {number} categoryId - Category ID
 * @param {Object} subcategoryData - Subcategory data
 * @returns {Promise<Object>} Created subcategory data
 */
export async function manifestcreateSubcategory(categoryId, subcategoryData) {
  try {
    console.log("Creating manifestation subcategory:", { categoryId, subcategoryData });
    const response = await fetch(
      `${API_BASE_URL}/manifestation-categories/${categoryId}/subcategories`,
      {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(subcategoryData),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("manifestcreateSubcategory error:", error);
    throw error;
  }
}

/**
 * Update existing manifestation subcategory
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated subcategory data
 */
export async function manifestupdateSubcategory(categoryId, subcategoryId, updateData) {
  try {
    console.log("Updating manifestation subcategory:", { categoryId, subcategoryId, updateData });
    const response = await fetch(`${API_BASE_URL}/manifestation-categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("manifestupdateSubcategory error:", error);
    throw error;
  }
}

/**
 * Delete manifestation subcategory
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @returns {Promise<Object>} Deletion response
 */
export async function manifestdeleteSubcategory(categoryId, subcategoryId) {
  try {
    console.log("Deleting manifestation subcategory:", { categoryId, subcategoryId });
    const response = await fetch(`${API_BASE_URL}/manifestation-categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("manifestdeleteSubcategory error:", error);
    throw error;
  }
}
