import apiClient from './client';

export const addressesApi = {
  // Search UAE areas using Nominatim
  searchUAE: async (query) => {
    if (query.length < 3) return [];
    
    try {
      const response = await apiClient.get('/addresses/search-uae', {
        params: { query }
      });
      return response.data.data;
    } catch (error) {
      console.error('Error searching UAE areas:', error);
      return [];
    }
  },

  // Fallback: hardcoded UAE emirates
  getEmirates: () => [
    'Dubai',
    'Abu Dhabi',
    'Sharjah',
    'Ajman',
    'Ras Al Khaimah',
    'Fujairah',
    'Umm Al Quwain'
  ],

  // Get dropdown options (existing areas from DB)
  getDropdown: async () => {
    try {
      const response = await apiClient.get('/addresses/dropdown/options');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching dropdown options:', error);
      return [];
    }
  },
};




