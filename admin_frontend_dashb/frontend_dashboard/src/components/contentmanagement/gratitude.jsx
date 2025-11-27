import React, { useState, useEffect } from "react";
import { 
  gratitgetCategories, 
  gratitgetSubcategories, 
  gratitcreateSubcategory, 
  gratitupdateSubcategory, 
  gratitdeleteSubcategory 
} from '../../api/apis';
import ContentSection from './ContentSection';

export default function Gratitudes({ userInfo }) {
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
      const categoriesData = await gratitgetCategories();
      console.log('Fetched gratitude categories:', categoriesData);
      setCategories(categoriesData);
      setError("");
    } catch (error) {
      console.error('Error fetching gratitude categories:', error);
      setError('Failed to load gratitude categories');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      const subcategoriesData = await gratitgetSubcategories(selectedCategory);
      console.log('Fetched gratitude subcategories:', subcategoriesData);
      setSubcategories(subcategoriesData);
      setError("");
    } catch (error) {
      console.error('Error fetching gratitude subcategories:', error);
      setError('Failed to load gratitude subcategories');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContent = async (content) => {
    try {
      setLoading(true);
      const response = await gratitcreateSubcategory(selectedCategory, {
        content: content.trim()
      });
      
      console.log('Created gratitude subcategory:', response);
      setSuccessMessage('Gratitude content created successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error creating gratitude content:', error);
      const errorMessage = error.message.includes("403") 
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to create gratitude content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateContent = async (subcategoryId, content) => {
    try {
      setLoading(true);
      const response = await gratitupdateSubcategory(selectedCategory, subcategoryId, {
        content: content.trim()
      });
      
      console.log('Updated gratitude subcategory:', response);
      setSuccessMessage('Gratitude content updated successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error updating gratitude content:', error);
      const errorMessage = error.message.includes("403")
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to update gratitude content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContent = async (subcategoryId) => {
    try {
      setLoading(true);
      const response = await gratitdeleteSubcategory(selectedCategory, subcategoryId);
      
      console.log('Deleted gratitude subcategory:', response);
      setSuccessMessage('Gratitude content deleted successfully!');
      
      // Refresh subcategories list
      await fetchSubcategories();
      return { success: true };
    } catch (error) {
      console.error('Error deleting gratitude content:', error);
      const errorMessage = error.message.includes("403")
        ? "Access denied. Admin or SuperAdmin role required."
        : error.message || 'Failed to delete gratitude content';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return (
    <ContentSection
      sectionName="Gratitude"
      colorScheme="blue"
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