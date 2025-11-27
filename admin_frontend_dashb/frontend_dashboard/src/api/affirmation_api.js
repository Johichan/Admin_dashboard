
import { getAuthHeaders } from "./login_api";


// ✅ FIXED VERSION — includes Authorization header
export const affirmgetCategories = async () => {
  try {
    console.log("Fetching categories from API...");

    const response = await fetch("http://127.0.0.1:8000/categories", {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw API response:", data);

    return data.categories || [];
  } catch (error) {
    console.error("getCategories error:", error);
    return [];
  }
};

export const affirmgetSubcategories = async (categoryId) => {
  try {
    console.log("Fetching subcategories for category:", categoryId);
    const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}/subcategories`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    console.log("Raw subcategories response:", data);

    return data.subcategories || [];
  } catch (error) {
    console.error("getSubcategories error:", error);
    throw error;
  }
};

export const affirmcreateSubcategory = async (categoryId, subcategoryData) => {
  try {
    console.log("Creating subcategory:", { categoryId, subcategoryData });
    const response = await fetch(
      `http://127.0.0.1:8000/categories/${categoryId}/subcategories`,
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
    console.error("createSubcategory error:", error);
    throw error;
  }
};

export const affirmupdateSubcategory = async (categoryId, subcategoryId, updateData) => {
  try {
    console.log("Updating subcategory:", { categoryId, subcategoryId, updateData });
    const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}/subcategories/${subcategoryId}`, {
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
    console.error("updateSubcategory error:", error);
    throw error;
  }
};

export const affirmdeleteSubcategory = async (categoryId, subcategoryId) => {
  try {
    console.log("Deleting subcategory:", { categoryId, subcategoryId });
    const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}/subcategories/${subcategoryId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    return await response.json();
  } catch (error) {
    console.error("deleteSubcategory error:", error);
    throw error;
  }
};