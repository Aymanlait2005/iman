import { useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: any) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true); // باش نعرفو واش كنمشيو نجيبو البيانات

  const router = useRouter();
  const segments = useSegments();

  // 1. قراءة الـ Token فاش كيشعل التطبيق
  useEffect(() => {
    loadStorageData();
  }, []);

  const loadStorageData = async () => {
    try {
      const savedToken = await SecureStore.getItemAsync('userToken');
      if (savedToken) {
        setToken(savedToken);
        // جيب معلومات المستخدم من الـ API باش نتأكدو أن الـ Token باقي خدام
        const res = await api.get('/profile', {
            headers: { Authorization: `Bearer ${savedToken}` }
        });
        setUser(res.data.data);
      }
    } catch (e) {
      await SecureStore.deleteItemAsync('userToken');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. حماية المسارات (Navigation Guard)
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!token && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (token && inAuthGroup) {
      router.replace('/(drawer)');
    }
  }, [token, segments, isLoading]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/login', { email, password });
    const userToken = res.data.data.token;
    const userData = res.data.data.user;

    await SecureStore.setItemAsync('userToken', userToken);
    setToken(userToken);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await api.post('/logout'); // عيط للباك اند يمسح التوكن
    } catch (e) {
      console.log("Logout error on server", e);
    } finally {
      await SecureStore.deleteItemAsync('userToken');
      setToken(null);
      setUser(null);
      router.replace('/(auth)/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);