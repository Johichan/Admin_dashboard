import React, { useState, useEffect } from "react";
import { 
  affirmgetCategories, 
  affirmgetSubcategories, 
  affirmcreateSubcategory, 
  affirmupdateSubcategory, 
  affirmdeleteSubcategory 
} from '../../api/apis';
import ContentSection from './ContentSection';

export default function Affirmations({ userInfo }) {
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
      const categoriesData = await affirmgetCategories();
      console.log('Fetched affirmation categories:', categoriesData);
      setCategories(categoriesData);
      setError("");
    } catch (error) {
      console.error('Error fetching affirmation categories:', error);
      setError('Failed to load affirmation categories');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      const subcategoriesData = await affirmgetSubcategories(selectedCategory);
      console.log('Fetched affirmation subcategories:', subcategoriesData);
      setSubcategories(subcategoriesData);
      setError("");
    } catch (error) {
      console.error('Error fetching affirmation subcategories:', error);
      setError('Failed to load affirmation subcategories');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContent = async (content) => {
    try {
      setLoading(true);
      const response = await affirmcreateSubcategory(selectedCategory, {
        content: content.trim()
      });
      
      console.log('Created affirmation subcategory:', response);
      setSuccessMessage('Affirmation content created successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error creating affirmation content:', error);
      const errorMessage = error.message.includes("403") 
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to create affirmation content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateContent = async (subcategoryId, content) => {
    try {
      setLoading(true);
      const response = await affirmupdateSubcategory(selectedCategory, subcategoryId, {
        content: content.trim()
      });
      
      console.log('Updated affirmation subcategory:', response);
      setSuccessMessage('Affirmation content updated successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error updating affirmation content:', error);
      const errorMessage = error.message.includes("403")
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to update affirmation content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContent = async (subcategoryId) => {
    try {
      setLoading(true);
      const response = await affirmdeleteSubcategory(selectedCategory, subcategoryId);
      
      console.log('Deleted affirmation subcategory:', response);
      setSuccessMessage('Affirmation content deleted successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error deleting affirmation content:', error);
      const errorMessage = error.message.includes("403")
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to delete affirmation content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return (
    <ContentSection
      sectionName="Affirmation"
      colorScheme="green"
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