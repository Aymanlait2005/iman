import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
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
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const STORAGE_URL = "https://latrice-untiled-raiden.ngrok-free.dev/storage/";

export default function ProfileScreen() {
  const { user, setUser } = useAuth(); // غادي نحتاجو setUser باش نحدثو البيانات ف التطبيق كامل

  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // تحديث الحقول إذا تغير الـ user ف الـ Context
  useEffect(() => {
    if (user) {
      setFirstName(user.first_name);
      setLastName(user.last_name);
      setEmail(user.email);
      setPhone(user.phone || '');
    }
  }, [user]);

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

  const handleUpdate = async () => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const formData = new FormData();
      formData.append('first_name', firstName);
      formData.append('last_name', lastName);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('_method', 'PUT'); // ضروري لـ Laravel باش يفهم أنها Update

      if (image) {
        const uriParts = image.split('.');
        const fileType = uriParts[uriParts.length - 1];
        // @ts-ignore
        formData.append('profile_image', {
          uri: image,
          name: `profile.${fileType}`,
          type: `image/${fileType}`,
        });
      }

      const response = await api.post('/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        setSuccessMessage('Profil mis à jour !');
        setUser(response.data.data); // تحديث بيانات المستخدم ف الـ Context (Sidebar غادي تتبدل أوتوماتيكياً)
        setImage(null);
      }
    } catch (error: any) {
  // 1. كنعلمو TypeScript أن errors هي عبارة على Object فيه Keys (strings) و Values (Array ديال strings)
  const errors = error.response?.data?.errors as Record<string, string[]>;

  if (errors && typeof errors === 'object') {
    // 2. دابا TypeScript كيعرف أن Object.values(errors)[0] هي Array ديال strings
    const firstErrorArray = Object.values(errors)[0]; 
    if (firstErrorArray && firstErrorArray.length > 0) {
      setErrorMessage(firstErrorArray[0]); // كياخد أول رسالة خطأ
    } else {
      setErrorMessage("Une erreur est survenue.");
    }
  } else {
    // إذا كان الخطأ ماشي ديال الـ Validation (مثلاً السيرفر طايح)
    setErrorMessage(error.response?.data?.message || 'Erreur lors de la mise à jour.');
  }
}finally {
      setLoading(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      "Supprimer le compte",
      "Êtes-vous sûr ؟ هاد الإجراء لا يمكن التراجع عنه.",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", style: "destructive", onPress: handleDeleteAccount }
      ]
    );
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/profile');
      // الـ Interceptor ديال 401 ولا الـ Logout غادي يتكلفو بالباقي
      Alert.alert("Compte supprimé");
    } catch (error) {
      Alert.alert("Erreur", "Impossible de supprimer le compte.");
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.imageWrapper} onPress={pickImage}>
{
  image || user?.profile_image ? (
    <Image
      source={{
        uri: image || `${STORAGE_URL}${user?.profile_image}`,
      }}
      style={styles.avatar}
    />
  ) : (
    <View style={styles.avatarPlaceholder}>
      <Text style={styles.avatarText}>
        {`${user?.first_name?.charAt(0) || ''}${user?.last_name?.charAt(0) || ''}`}
      </Text>
    </View>
  )
}
            <View style={styles.editIconCircle}>
              <Ionicons name="camera" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={styles.fullTitle}>{user?.first_name} {user?.last_name}</Text>
          <Text style={styles.memberSince}>Membre actif</Text>
        </View>

        {/* Feedback Messages */}
        {errorMessage ? <View style={styles.errorBox}><Text style={styles.errorText}>{errorMessage}</Text></View> : null}
        {successMessage ? <View style={styles.successBox}><Text style={styles.successText}>{successMessage}</Text></View> : null}

        {/* Form Section */}
        <View style={styles.formCard}>
          <Label text="Prénom" />
          <Input value={firstName} onChange={setFirstName} icon="person-outline" />

          <Label text="Nom" />
          <Input value={lastName} onChange={setLastName} icon="person-outline" />

          <Label text="Email" />
          <Input value={email} onChange={setEmail} icon="mail-outline" keyboard="email-address" />

          <Label text="Téléphone" />
          <Input value={phone} onChange={setPhone} icon="call-outline" keyboard="phone-pad" />

          <TouchableOpacity 
            style={[styles.saveButton, loading && { opacity: 0.7 }]} 
            onPress={handleUpdate} 
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Enregistrer les modifications</Text>}
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <TouchableOpacity style={styles.deleteLink} onPress={confirmDelete}>
          <Text style={styles.deleteText}>Supprimer mon compte</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// مكونات صغيرة (Sub-components) باش الكود يبقا نقي
const Label = ({ text }: { text: string }) => <Text style={styles.label}>{text}</Text>;
const Input = ({ value, onChange, icon, keyboard = 'default' }: any) => (
  <View style={styles.inputContainer}>
    <Ionicons name={icon} size={20} color="#94A3B8" style={{ marginRight: 10 }} />
    <TextInput 
      value={value} 
      onChangeText={onChange} 
      style={styles.input} 
      keyboardType={keyboard}
      autoCapitalize="none"
    />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  header: { alignItems: 'center', marginVertical: 20 },
  imageWrapper: { position: 'relative', marginBottom: 15 },
  avatar: { width: 110, height: 110, borderRadius: 55, borderWidth: 4, borderColor: '#fff' },
  editIconCircle: { 
    position: 'absolute', bottom: 0, right: 0, 
    backgroundColor: Colors.primary, width: 34, height: 34, 
    borderRadius: 17, justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#F8FAFC'
  },
  fullTitle: { fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
  memberSince: { fontSize: 14, color: '#64748B', marginTop: 4 },
  
  formCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  label: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 8, marginLeft: 4 },
  inputContainer: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', 
    borderRadius: 12, paddingHorizontal: 15, height: 55, marginBottom: 15 
  },
  avatarPlaceholder: {
  width: 110,
  height: 110,
  borderRadius: 55,
  backgroundColor: '#2563EB',
  justifyContent: 'center',
  alignItems: 'center',
},

avatarText: {
  color: '#FFFFFF',
  fontSize: 36,
  fontWeight: '700',
},
  input: { flex: 1, fontSize: 16, color: '#1E293B' },
  
  saveButton: { 
    backgroundColor: Colors.primary, height: 55, borderRadius: 12, 
    justifyContent: 'center', alignItems: 'center', marginTop: 10 
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  
  errorBox: { backgroundColor: '#FEF2F2', padding: 12, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#FECACA' },
  errorText: { color: '#DC2626', textAlign: 'center' },
  successBox: { backgroundColor: '#F0FDF4', padding: 12, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#BBF7D0' },
  successText: { color: '#16A34A', textAlign: 'center' },
  
  deleteLink: { marginTop: 30, alignItems: 'center' },
  deleteText: { color: '#EF4444', fontWeight: '600', fontSize: 14, textDecorationLine: 'underline' }
});