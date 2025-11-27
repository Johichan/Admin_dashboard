// src/api/gratitude_api.js
// Gratitude API functions following the exact same pattern as affirmations

import { getAuthHeaders } from './login_api';

const API_BASE_URL = "http://127.0.0.1:8000";

// ===== GRATITUDE CATEGORIES =====

/**
 * Get all gratitude categories
 * @returns {Promise<Array>} List of categories
 */
export async function gratitgetCategories() {
  try {
    console.log("Fetching gratitude categories from API...");

    const response = await fetch(`${API_BASE_URL}/gratitude-categories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw gratitude categories response:", data);

    return data.categories || [];
  } catch (error) {
    console.error("gratitgetCategories error:", error);
    return [];
  }
}

// ===== GRATITUDE SUBCATEGORIES =====

/**
 * Get subcategories for a specific gratitude category
 * @param {number} categoryId - Category ID
 * @returns {Promise<Array>} List of subcategories
 */
export async function gratitgetSubcategories(categoryId) {
  try {
    console.log("Fetching gratitude subcategories for category:", categoryId);
    const response = await fetch(`${API_BASE_URL}/gratitude-categories/${categoryId}/subcategories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw gratitude subcategories response:", data);

    return data.subcategories || [];
  } catch (error) {
    console.error("gratitgetSubcategories error:", error);
    throw error;
  }
}

/**
 * Create new gratitude subcategory
 * @param {number} categoryId - Category ID
 * @param {Object} subcategoryData - Subcategory data
 * @returns {Promise<Object>} Created subcategory data
 */
export async function gratitcreateSubcategory(categoryId, subcategoryData) {
  try {
    console.log("Creating gratitude subcategory:", { categoryId, subcategoryData });
    const response = await fetch(
      `${API_BASE_URL}/gratitude-categories/${categoryId}/subcategories`,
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
    console.error("gratitcreateSubcategory error:", error);
    throw error;
  }
}

/**
 * Update existing gratitude subcategory
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated subcategory data
 */
export async function gratitupdateSubcategory(categoryId, subcategoryId, updateData) {
  try {
    console.log("Updating gratitude subcategory:", { categoryId, subcategoryId, updateData });
    const response = await fetch(`${API_BASE_URL}/gratitude-categories/${categoryId}/subcategories/${subcategoryId}`, {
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
    console.error("gratitupdateSubcategory error:", error);
    throw error;
  }
}

/**
 * Delete gratitude subcategory
 * @param {number} categoryId - Category ID
 * @param {number} subcategoryId - Subcategory ID
 * @returns {Promise<Object>} Deletion response
 */
export async function gratitdeleteSubcategory(categoryId, subcategoryId) {
  try {
    console.log("Deleting gratitude subcategory:", { categoryId, subcategoryId });
    const response = await fetch(`${API_BASE_URL}/gratitude-categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("gratitdeleteSubcategory error:", error);
    throw error;
  }
}
