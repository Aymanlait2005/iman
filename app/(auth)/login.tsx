import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();

const handleLogin = async () => {
  setErrorMessage('');

  if (!email || !password) {
    setErrorMessage('Veuillez remplir tous les champs.');
    return;
  }

  setLoading(true);

  try {
    await login(email, password);
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      'Email ou mot de passe incorrect.';

    setErrorMessage(message);
  } finally {
    setLoading(false);
  }
};

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FB" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topCircle} />
        <View style={styles.bottomCircle} />

        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.header}>
            <Image
  source={require('../../assets/images/logo.png')}
  style={styles.logo}
/>

            <Text style={styles.title}>Bienvenue </Text>

            <Text style={styles.subtitle}>
              Connectez-vous pour continuer
            </Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            {/* Email */}
            <Text style={styles.label}>Adresse Email</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="mail-outline"
                size={22}
                color="#7B8794"
                style={styles.icon}
              />

              <TextInput
                placeholder="example@email.com"
                placeholderTextColor="#9AA5B1"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Password */}
            <Text style={styles.label}>Mot de passe</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={22}
                color="#7B8794"
                style={styles.icon}
              />

              <TextInput
                placeholder="••••••••"
                placeholderTextColor="#9AA5B1"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                style={[styles.input, { flex: 1 }]}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={
                    showPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={22}
                  color="#7B8794"
                />
              </TouchableOpacity>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotContainer} onPress={() => router.push('/(auth)/forgot-password')}>
              <Text style={styles.forgotText}>
                Mot de passe oublié ?
              </Text>
            </TouchableOpacity>

{errorMessage ? (
  <View style={styles.errorBox}>
    <Ionicons
      name="alert-circle-outline"
      size={18}
      color="#DC2626"
    />

    <Text style={styles.errorText}>
      {errorMessage}
    </Text>
  </View>
) : null}
            {/* Login Button */}
            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.buttonText}>
                    Se connecter
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color="#fff"
                  />
                </>
              )}
            </TouchableOpacity>

            {/* Register */}
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity style={styles.registerContainer}>
                <Text style={styles.registerText}>
                  Vous n'avez pas de compte ?{' '}
                  <Text style={styles.registerNow}>
                    S'inscrire
                  </Text>
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },

  errorBox: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FEF2F2',
  borderWidth: 1,
  borderColor: '#FECACA',
  paddingVertical: 14,
  paddingHorizontal: 14,
  borderRadius: 14,
  marginBottom: 20,
  gap: 8,
},

errorText: {
  color: '#DC2626',
  fontSize: 14,
  flex: 1,
  fontWeight: '500',
},
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  topCircle: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 200,
    backgroundColor: 'rgba(37, 99, 235, 0.08)',
    top: -80,
    right: -60,
  },

  bottomCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 200,
    backgroundColor: 'rgba(37, 99, 235, 0.06)',
    bottom: -80,
    left: -60,
  },

header: {
  alignItems: 'center',
  marginBottom: 25,
},


logo: {
  width: 280,
  height: 160,
  resizeMode: 'contain',
},
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 15,
    color: '#6B7280',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 24,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.08,
    shadowRadius: 25,

    elevation: 8,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 10,
    marginLeft: 4,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 62,
    marginBottom: 18,
  },

  icon: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#111827',
  },

  forgotContainer: {
    alignItems: 'flex-end',
    marginBottom: 28,
  },

  forgotText: {
    color: '#2563EB',
    fontWeight: '700',
    fontSize: 14,
  },

  button: {
    height: 62,
    borderRadius: 18,
    backgroundColor: '#2563EB',

    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,

    shadowColor: '#2563EB',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.35,
    shadowRadius: 20,

    elevation: 10,
  },

  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },

  registerContainer: {
    marginTop: 28,
    alignItems: 'center',
  },

  registerText: {
    color: '#6B7280',
    fontSize: 15,
  },

  registerNow: {
    color: '#2563EB',
    fontWeight: '800',
  },
});