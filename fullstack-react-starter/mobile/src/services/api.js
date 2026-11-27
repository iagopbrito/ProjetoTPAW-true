import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const TOKEN_KEY = 'token';

// 10.0.2.2 = localhost da máquina quando rodando no emulador Android.
// Em celular físico, use o IP da sua máquina via EXPO_PUBLIC_API_URL.
const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3333/api',
  timeout: 60000, // 60s: o plano gratuito do Render leva ~1 min para "acordar",
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
