import { useState, useCallback } from 'react';
import cvService from '../services/cvService';

const useCV = () => {
  const [cv, setCV] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCV = useCallback(async (cvId) => {
    try {
      setLoading(true);
      setError(null);
      const data = await cvService.getCV(cvId);
      setCV(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching CV');
      console.error('Error fetching CV:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveCV = useCallback(async (cvData, cvId = null) => {
    try {
      setLoading(true);
      setError(null);
      let savedCV;
      
      if (cvId) {
        savedCV = await cvService.updateCV(cvId, cvData);
      } else {
        savedCV = await cvService.createCV(cvData);
      }
      
      setCV(savedCV);
      return savedCV;
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving CV');
      console.error('Error saving CV:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    cv,
    loading,
    error,
    fetchCV,
    saveCV,
  };
};

export default useCV; 