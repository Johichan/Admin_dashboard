import React, { useState, useEffect } from "react";
import { 
  manifestgetCategories, 
  manifestgetSubcategories, 
  manifestcreateSubcategory, 
  manifestupdateSubcategory, 
  manifestdeleteSubcategory 
} from '../../api/apis';
import ContentSection from './ContentSection';

export default function Manifestations({ userInfo }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch subcategories when category changes
  useEffect(() => {
    if (selectedCategory) {
      fetchSubcategories();
    } else {
      setSubcategories([]);
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const categoriesData = await manifestgetCategories();
      console.log('Fetched manifestation categories:', categoriesData);
      setCategories(categoriesData);
      setError("");
    } catch (error) {
      console.error('Error fetching manifestation categories:', error);
      setError('Failed to load manifestation categories');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      const subcategoriesData = await manifestgetSubcategories(selectedCategory);
      console.log('Fetched manifestation subcategories:', subcategoriesData);
      setSubcategories(subcategoriesData);
      setError("");
    } catch (error) {
      console.error('Error fetching manifestation subcategories:', error);
      setError('Failed to load manifestation subcategories');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContent = async (content) => {
    try {
      setLoading(true);
      const response = await manifestcreateSubcategory(selectedCategory, {
        content: content.trim()
      });
      
      console.log('Created manifestation subcategory:', response);
      setSuccessMessage('Manifestation content created successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error creating manifestation content:', error);
      const errorMessage = error.message.includes("403") 
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to create manifestation content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateContent = async (subcategoryId, content) => {
    try {
      setLoading(true);
      const response = await manifestupdateSubcategory(selectedCategory, subcategoryId, {
        content: content.trim()
      });
      
      console.log('Updated manifestation subcategory:', response);
      setSuccessMessage('Manifestation content updated successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error updating manifestation content:', error);
      const errorMessage = error.message.includes("403")
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to update manifestation content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContent = async (subcategoryId) => {
    try {
      setLoading(true);
      const response = await manifestdeleteSubcategory(selectedCategory, subcategoryId);
      
      console.log('Deleted manifestation subcategory:', response);
      setSuccessMessage('Manifestation content deleted successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error deleting manifestation content:', error);
      const errorMessage = error.message.includes("403")
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to delete manifestation content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return (
    <ContentSection
      sectionName="Manifestation"
      colorScheme="purple"
      userInfo={userInfo}
      categories={categories}
      selectedCategory={selectedCategory}
      setSelectedCategory={setSelectedCategory}
      subcategories={subcategories}
      loading={loading}
      error={error}
      successMessage={successMessage}
      setError={setError}
      setSuccessMessage={setSuccessMessage}
      onCreateContent={handleCreateContent}
      onUpdateContent={handleUpdateContent}
      onDeleteContent={handleDeleteContent}
    />
  );
}