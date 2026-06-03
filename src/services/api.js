import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const vendingMachineApi = {
  getProducts: async () => {
    const response = await apiClient.get('/products');
    return response.data;
  },

  getMachineStatus: async () => {
    const response = await apiClient.get('/machine/status');
    return response.data;
  },

  insertMoney: async (amount = 10000) => {
    const response = await apiClient.post(`/machine/insert?amount=${amount}`);
    return response.data;
  },

  ejectMoney: async () => {
    const response = await apiClient.post('/machine/eject');
    return response.data;
  },

  selectProduct: async (productId) => {
    const response = await apiClient.post(`/machine/select?id=${productId}`);
    return response.data;
  },

  dispenseMachine: async () => {
    const response = await apiClient.post('/machine/dispense');
    return response.data;
  }
};