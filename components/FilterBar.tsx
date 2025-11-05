import React, { useState, useRef, useEffect } from 'react';
import { Category } from '../types';

interface FilterBarProps {
  onCategoryChange: (categories: Category[]) => void;
  onAvailabilityChange: (status: 'all' | 'available' | 'unavailable') => void;
  selectedCategories: Category[];
  availabilityFilter: 'all' | 'available' | 'unavailable';
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  onCategoryChange, 
  onAvailabilityChange,
  selectedCategories,
  availabilityFilter
}) => {
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const allCategories = Object.values(Category);

  const handleCategoryToggle = (category: Category) => {
    const newSelected = selectedCategories.includes(category)
      ? selectedCategories.filter(c => c !== category)
      : [...selectedCategories, category];
    onCategoryChange(newSelected);
  };
  
  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="my-6 p-4 bg-white rounded-lg shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="font-semibold text-gray-800">Filter by:</span>
        {/* Category Filter */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 focus:ring-blue-500"
          >
            Category {selectedCategories.length > 0 && `(${selectedCategories.length})`}
            <svg className="-mr-1 ml-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
          {isCategoryDropdownOpen && (
            <div className="origin-top-left absolute left-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
              <div className="py-1">
                {allCategories.map(cat => (
                  <label key={cat} className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => handleCategoryToggle(cat)}
                    />
                    <span className="ml-3">{cat}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Availability Filter */}
      <div className="flex items-center space-x-4">
        <span className="font-semibold text-gray-800">Status:</span>
        <div className="flex items-center gap-4">
          {(['all', 'available', 'unavailable'] as const).map(status => (
            <label key={status} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="availability"
                value={status}
                checked={availabilityFilter === status}
                onChange={(e) => onAvailabilityChange(e.target.value as 'all' | 'available' | 'unavailable')}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700 capitalize">{status}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterBar;