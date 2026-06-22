import { useState } from 'react';

/**
 * Custom hook for reading and writing to localStorage with state sync.
 * @param {string} key - Cache key name.
 * @param {any} initialValue - Default value.
 * @returns {Array} State value and setter function.
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`[useLocalStorage] Error reading key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`[useLocalStorage] Error writing key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
};

export default useLocalStorage;
