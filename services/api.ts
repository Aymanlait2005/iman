import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";
const BASE_URL = process.env.EXPO_PUBLIC_API_URL + "/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
  timeout: 15000,
});
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await SecureStore.getItemAsync("userToken");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error fetching token from SecureStore:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

/**
 * ✅ Interceptor للاستجابة (Responses)
 * وظيفته: مراقبة الأخطاء القادمة من السيرفر بشكل عام
 */
api.interceptors.response.use(
  (response) => response, // إذا كانت الاستجابة ناجحة (200-299)
  async (error: AxiosError) => {
    // إذا كان الخطأ 401 (Unauthorized) يعني التوكن غير صالح أو انتهى
    if (error.response?.status === 401) {
      console.warn("Session expirée ou Token invalide. Déconnexion...");

      try {
        // مسح التوكن من الجهاز
        await SecureStore.deleteItemAsync("userToken");

        /* 
           ملاحظة: التوجيه (Navigation) لصفحة التسجيل يتم عادةً داخل 
           AuthContext لأننا لا نملك الوصول للـ Router هنا مباشرة.
           بمجرد مسح التوكن، الـ AuthContext سيتأثر ويحول المستخدم للـ Login.
        */
      } catch (err) {
        console.error("Error during cleanup on 401:", err);
      }
    }

    // معالجة أخطاء الشبكة (Network Error)
    if (!error.response) {
      console.error(
        "Erreur réseau - Vérifiez votre connexion ou le serveur backend.",
      );
    }

    return Promise.reject(error);
  },
);

export default api;
