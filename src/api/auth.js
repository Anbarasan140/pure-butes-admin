import apiClient from './client';

export const authApi = {
  login: async (email, password) => {
    const response = await apiClient.post('/login', {
      email,
      password,
    });
    return response.data;
  },

  register: async (name, email, password, passwordConfirmation, role) => {
    const response = await apiClient.post('/register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
      role,
    });
    return response.data;
  },

  logout: async () => {
    await apiClient.post('/logout');
  },

  getUser: async () => {
    const response = await apiClient.get('/user');
    return response.data.data;
  },

  updateProfile: async (name, email) => {
    const response = await apiClient.put('/user/profile', {
      name,
      email,
    });
    return response.data;
  },
};




