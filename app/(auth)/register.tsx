import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router'; // زدنا Stack هنا
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../constants/Colors';
import api from '../../services/api';

export default function RegisterScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const router = useRouter();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

const handleRegister = async () => {
  // Réinitialiser les messages
  setErrorMessage('');
  setSuccessMessage('');

  if (!firstName || !lastName || !email || !password || !passwordConfirm) {
    setErrorMessage('Veuillez remplir tous les champs obligatoires.');
    return;
  }

  if (password !== passwordConfirm) {
    setErrorMessage('Les mots de passe ne correspondent pas.');
    return;
  }

  setLoading(true);

  try {
    const formData = new FormData();
    formData.append('first_name', firstName);
    formData.append('last_name', lastName);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('password', password);
    formData.append('password_confirmation', passwordConfirm);

    if (image) {
      const uriParts = image.split('.');
      const fileType = uriParts[uriParts.length - 1];

      // @ts-ignore
      formData.append('profile_image', {
        uri: image,
        name: `photo.${fileType}`,
        type: `image/${fileType}`,
      });
    }

    const response = await api.post('/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (response.data.success) {
      setSuccessMessage('Compte créé avec succès !');

      setTimeout(() => {
        router.replace('/(auth)/login');
      }, 1500);
    }
  } catch (error: any) {
    const errors = error.response?.data?.errors;
    let errorMsg =
      error.response?.data?.message || "Erreur lors de l'inscription.";

    if (errors) {
      const firstKey = Object.keys(errors)[0];
      errorMsg = errors[firstKey][0];
    }

    setErrorMessage(errorMsg);
  } finally {
    setLoading(false);
  }
};

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      {/* هاد السطر هو اللي كيحيد الـ Navbar الفوقانية */}
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Logo & Header Section */}
        <View style={styles.headerSection}>

            <Text style={styles.brandName}>register</Text>
            <Text style={styles.subtitle}>Créez votre compte pour commencer</Text>
        </View>

        {/* Profile Image Picker */}
        <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.profileImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="person-add-outline" size={30} color={Colors.primary} />
            </View>
          )}
          <View style={styles.editBadge}>
            <Ionicons name="camera" size={14} color="#fff" />
          </View>
        </TouchableOpacity>

{errorMessage ? (
  <View style={styles.errorBox}>
    <Ionicons
      name="alert-circle-outline"
      size={20}
      color="#DC2626"
      style={{ marginRight: 8 }}
    />
    <Text style={styles.errorText}>{errorMessage}</Text>
  </View>
) : null}

{successMessage ? (
  <View style={styles.successBox}>
    <Ionicons
      name="checkmark-circle-outline"
      size={20}
      color="#16A34A"
      style={{ marginRight: 8 }}
    />
    <Text style={styles.successText}>{successMessage}</Text>
  </View>
) : null}
        {/* Form Fields */}
        <View style={styles.form}>
          <View style={styles.row}>
            <View style={[styles.inputWrapper, { flex: 1, marginRight: 8 }]}>
              <TextInput placeholder="Prénom" style={styles.input} value={firstName} onChangeText={setFirstName} />
            </View>
            <View style={[styles.inputWrapper, { flex: 1, marginLeft: 8 }]}>
              <TextInput placeholder="Nom" style={styles.input} value={lastName} onChangeText={setLastName} />
            </View>
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={20} color="#999" style={styles.icon} />
            <TextInput placeholder="Email" style={styles.input} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="call-outline" size={20} color="#999" style={styles.icon} />
            <TextInput placeholder="Téléphone" style={styles.input} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={20} color="#999" style={styles.icon} />
            <TextInput placeholder="Mot de passe" style={styles.input} secureTextEntry={!showPassword} value={password} onChangeText={setPassword} />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#999" />
            </TouchableOpacity>
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#999" style={styles.icon} />
            <TextInput placeholder="Confirmer" style={styles.input} secureTextEntry={!showPassword} value={passwordConfirm} onChangeText={setPasswordConfirm} />
          </View>

          <TouchableOpacity style={[styles.mainButton, loading && { opacity: 0.8 }]} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>S'inscrire</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.replace('/(auth)/login')} style={styles.loginLink}>
            <Text style={styles.linkText}>Déjà inscrit ? <Text style={styles.loginText}>Se connecter</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // =========================
  // Main Container
  // =========================
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC', // Light professional background
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
  },

  // =========================
  // Header Section
  // =========================
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },

  logo: {
    width: 84,
    height: 84,
    resizeMode: 'contain',
    marginBottom: 12,
  },
  errorBox: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FEF2F2',
  borderWidth: 1,
  borderColor: '#FECACA',
  borderRadius: 14,
  padding: 14,
  marginBottom: 20,
},

errorText: {
  flex: 1,
  color: '#DC2626',
  fontSize: 14,
  fontWeight: '600',
  lineHeight: 20,
},

successBox: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#F0FDF4',
  borderWidth: 1,
  borderColor: '#BBF7D0',
  borderRadius: 14,
  padding: 14,
  marginBottom: 20,
},

successText: {
  flex: 1,
  color: '#16A34A',
  fontSize: 14,
  fontWeight: '600',
  lineHeight: 20,
},

  brandName: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.primary,
    textTransform: 'capitalize',
    letterSpacing: -0.5,
  },

  subtitle: {
    marginTop: 8,
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },

  // =========================
  // Profile Image Picker
  // =========================
  imageContainer: {
    alignSelf: 'center',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 36,
    position: 'relative',
    borderWidth: 4,
    borderColor: 'rgba(37, 99, 235, 0.08)', // subtle primary border

    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },

  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 55,
  },

  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  editBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',

    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  // =========================
  // Form Layout
  // =========================
  form: {
    width: '100%',
  },

  row: {
    flexDirection: 'row',
    gap: 12,
  },

  // =========================
  // Input Fields
  // =========================
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',

    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },

  icon: {
    marginRight: 12,
    color: '#94A3B8',
  },

  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
  },

  // =========================
  // Primary Button
  // =========================
  mainButton: {
    height: 60,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,

    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // =========================
  // Login Link
  // =========================
  loginLink: {
    marginTop: 28,
    alignItems: 'center',
  },

  linkText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },

  loginText: {
    color: Colors.primary,
    fontWeight: '700',
  },
});