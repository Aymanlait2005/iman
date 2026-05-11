import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleResetRequest = async () => {
    if (!email) {
      Alert.alert("Attention", "Veuillez entrer votre adresse email.");
      return;
    }

    setLoading(true);
    try {
      // إرسال الطلب للـ Backend
      const response = await api.post('/forgot-password', { email });

      if (response.data.success) {
        Alert.alert(
          "Lien envoyé", 
          "Un lien de réinitialisation a été envoyé à votre adresse email.",
          [{ text: "OK", onPress: () => router.replace('/(auth)/login') }]
        );
      }
    } catch (error: any) {
      // التعامل مع أخطاء الـ Validation (مثلا الإيميل غير موجود)
      const errorMsg = error.response?.data?.errors?.email 
        ? error.response.data.errors.email[0] 
        : "Une erreur est survenue. Veuillez réessayer.";
      
      Alert.alert("Erreur", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.inner}>
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>

        {/* Header & Logo */}
        <View style={styles.header}>
          <Image 
            source={require('../../assets/images/logo.png')} 
            style={styles.logo} 
          />
          <Text style={styles.title}>Mot de passe oublié ?</Text>
          <Text style={styles.subtitle}>
            Entrez votre adresse email pour recevoir un lien de réinitialisation.
          </Text>
        </View>

        {/* Input Section */}
        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={22} color="#999" style={styles.icon} />
            <TextInput 
              placeholder="Votre Email" 
              placeholderTextColor="#999"
              style={styles.input} 
              autoCapitalize="none" 
              keyboardType="email-address"
              value={email} 
              onChangeText={setEmail} 
            />
          </View>

          <TouchableOpacity 
            style={[styles.mainButton, loading && { opacity: 0.8 }]} 
            onPress={handleResetRequest}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Envoyer le lien</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.cancelLink}>
            <Text style={styles.cancelText}>Retour à la connexion</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  inner: { flex: 1, padding: 28, justifyContent: 'center' },
  
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 45,
    height: 45,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },

  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 90,
    height: 90,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
    paddingHorizontal: 10,
  },

  form: { width: '100%' },
  inputWrapper: { 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface, 
    paddingHorizontal: 15,
    height: 60,
    borderRadius: 16, 
    marginBottom: 25, 
    borderWidth: 1, 
    borderColor: '#eee' 
  },
  icon: { marginRight: 12 },
  input: { flex: 1, color: Colors.text, fontSize: 16 },
  
  mainButton: { 
    backgroundColor: Colors.primary, 
    height: 60,
    borderRadius: 16, 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  
  cancelLink: { marginTop: 25, alignItems: 'center' },
  cancelText: { color: '#888', fontSize: 14, fontWeight: '500' }
});