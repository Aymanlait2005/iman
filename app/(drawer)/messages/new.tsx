import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../../constants/Colors';
import api from '../../../services/api';

const STORAGE_URL = "https://latrice-untiled-raiden.ngrok-free.dev/storage/";

export default function NewChatScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false); // لودينغ خاص بإنشاء المحادثة
  const router = useRouter();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("Error fetching users", err);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = async (participantId: number, firstName: string, lastName: string, profileImage: string) => {
    if (actionLoading) return;

    try {
      setActionLoading(true);
      
      // 1. صيفط الطلب للباك أند
      // تأكد أن الباك أند كيتسنى "participant_id"
      const res = await api.post('/conversations', { 
        participant_id: participantId 
      });

      console.log("Conversation Response:", res.data);

      if (res.data.success) {
        const conversationId = res.data.data.id;
        
        // 2. الانتقال لصفحة الشات مع تمرير المعلومات
        router.replace({
          pathname: "/(drawer)/messages/[id]",
          params: { 
            id: conversationId, 
            name: `${firstName} ${lastName}`,
            image: profileImage
          }
        });
      } else {
        Alert.alert("Erreur", "Impossible de créer la conversation.");
      }
    } catch (err: any) {
      console.error("Error starting conversation", err.response?.data || err.message);
      Alert.alert("Erreur", "Une erreur est survenue lors de la création de la discussion.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* هاد السطر كيتأكد أن العنوان كيبان ف الـ Navbar */}
      <Stack.Screen options={{ title: 'Nouveau message', headerShown: true }} />
      
      {actionLoading && (
        <View style={styles.overlayLoading}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={{ marginTop: 10 }}>Création de la discussion...</Text>
        </View>
      )}

      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.userCard} 
            onPress={() => startConversation(item.id, item.first_name, item.last_name, item.profile_image)}
          >
            <Image 
              source={item.profile_image ? { uri: `${STORAGE_URL}${item.profile_image}` } : require('../../../assets/images/logo.png')} 
              style={styles.avatar} 
            />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{item.first_name} {item.last_name}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucun utilisateur trouvé.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  overlayLoading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  userCard: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 15, backgroundColor: '#F8FAFC' },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  userEmail: { fontSize: 13, color: '#64748B' },
  empty: { textAlign: 'center', marginTop: 50, color: '#94A3B8' }
});