import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Live Backend URL (Update to https://api.suxessedu.com/api upon Hostinger VPS cutover)
const PROD_URL = "https://suxessedu.pythonanywhere.com/api";
const DEV_URL = "http://192.168.137.82:5000/api";

const API_URL = PROD_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Attach Stateless Bearer JWT Token (primary) + Session Cookie fallback
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const cookie = await AsyncStorage.getItem("userCookie");
    if (cookie) {
      config.headers.Cookie = cookie;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
