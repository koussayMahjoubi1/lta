// Helper functions

/**
 * Format a date to a readable string
 * @param {Date} date - The date to format
 * @returns {string} - The formatted date
 */
const formatDate = (date) => {
    if (!(date instanceof Date)) {
      throw new TypeError('Expected a Date instance');
    }
    return date.toISOString(); // Example format: 2024-08-10T12:00:00.000Z
  };
  
  /**
   * Paginate results
   * @param {Array} items - The array of items to paginate
   * @param {number} page - The page number
   * @param {number} limit - The number of items per page
   * @returns {Object} - Paginated result
   */
  const paginate = (items, page = 1, limit = 10) => {
    const offset = (page - 1) * limit;
    const paginatedItems = items.slice(offset, offset + limit);
    return {
      page,
      limit,
      totalItems: items.length,
      totalPages: Math.ceil(items.length / limit),
      data: paginatedItems,
    };
  };
  
  /**
   * Generate a random string of specified length
   * @param {number} length - The length of the string
   * @returns {string} - The random string
   */
  const generateRandomString = (length) => {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      result += charset[randomIndex];
    }
    return result;
  };
  
  /**
   * Check if an object is empty
   * @param {Object} obj - The object to check
   * @returns {boolean} - True if the object is empty, false otherwise
   */
  const isEmpty = (obj) => {
    return Object.keys(obj).length === 0;
  };

  //generate token with documentation 
  /**
   * Generate a JWT token
   * @param {string} userId - The user ID for which the token is generated
   * @returns {string} - The generated JWT token
   */
  
  module.exports = {
    formatDate,
    paginate,
    generateRandomString,
    isEmpty,
  };
  