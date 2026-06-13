const API_URL = import.meta.env.VITE_API_URL || '';

export const apiFetch = async (path, options = {}) => {
  const url = `${API_URL}${path}`;
  
  // Ensure headers include JSON type by default for POST/PUT if body is present
  if (options.body && !options.headers) {
    options.headers = {
      'Content-Type': 'application/json',
    };
  }
  
  return fetch(url, options);
};
