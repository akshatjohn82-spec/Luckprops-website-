import React, { createContext, useContext, useState, useEffect } from 'react';
import { Property } from '../types';
import { useToast } from './ToastContext';

interface CompareContextType {
  selectedProperties: Property[];
  addToCompare: (property: Property) => boolean;
  removeFromCompare: (propertyId: string) => void;
  toggleCompare: (property: Property) => void;
  isInCompare: (propertyId: string) => boolean;
  clearCompare: () => void;
  isCompareModalOpen: boolean;
  openCompareModal: () => void;
  closeCompareModal: () => void;
}

const STORAGE_KEY = 'luckprops_compared_properties_v1';

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [selectedProperties, setSelectedProperties] = useState<Property[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedProperties));
    } catch {
      // ignore
    }
  }, [selectedProperties]);

  const isInCompare = (id: string) => selectedProperties.some(p => p.id === id);

  const addToCompare = (property: Property): boolean => {
    if (isInCompare(property.id)) {
      return true;
    }
    if (selectedProperties.length >= 3) {
      showToast(
        'Comparison Limit Reached',
        'You can compare up to 3 properties at a time. Remove one to add another.',
        'warning'
      );
      return false;
    }
    const updated = [...selectedProperties, property];
    setSelectedProperties(updated);
    showToast(
      'Added to Comparison',
      `"${property.title}" (${updated.length}/3 selected)`,
      'success'
    );
    return true;
  };

  const removeFromCompare = (propertyId: string) => {
    const updated = selectedProperties.filter(p => p.id !== propertyId);
    setSelectedProperties(updated);
    showToast('Removed from Comparison', '', 'info');
  };

  const toggleCompare = (property: Property) => {
    if (isInCompare(property.id)) {
      removeFromCompare(property.id);
    } else {
      addToCompare(property);
    }
  };

  const clearCompare = () => {
    setSelectedProperties([]);
    showToast('Comparison Cleared', '', 'info');
  };

  const openCompareModal = () => {
    if (selectedProperties.length === 0) {
      showToast('Select Properties to Compare', 'Choose up to 3 properties to view them side-by-side.', 'info');
      return;
    }
    setIsCompareModalOpen(true);
  };

  const closeCompareModal = () => {
    setIsCompareModalOpen(false);
  };

  return (
    <CompareContext.Provider
      value={{
        selectedProperties,
        addToCompare,
        removeFromCompare,
        toggleCompare,
        isInCompare,
        clearCompare,
        isCompareModalOpen,
        openCompareModal,
        closeCompareModal
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
};
