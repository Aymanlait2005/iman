import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../../constants/Colors';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';

// رابط تخزين الصور في لارافيل
const STORAGE_URL = "https://latrice-untiled-raiden.ngrok-free.dev/storage/";

export default function ConversationsScreen() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // جلب المحادثات من السيرفر
  const fetchConversations = async () => {
    try {
      const res = await api.get('/conversations');
      // لارافيل paginate يرجع البيانات في res.data.data.data
      setConversations(res.data.data.data || []);
    } catch (err) {
      console.error("Erreur lors du chargement des conversations", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchConversations();
  }, []);

  // وظيفة لتنسيق الوقت بشكل مبسط
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderItem = ({ item }: { item: any }) => {
    // البحث عن الشخص الآخر في المحادثة (الذي ليس أنا)
    const otherParticipant = item.participants?.find((p: any) => p.id !== user?.id);
    const lastMsg = item.latest_message;

    return (
      <TouchableOpacity 
        style={styles.conversationCard} 
onPress={() => {
  if (item.id) {
    router.push({
      pathname: "/(drawer)/messages/[id]",
      params: { 
        id: item.id, 
        name: `${otherParticipant?.first_name} ${otherParticipant?.last_name}`,
        image: otherParticipant?.profile_image // زدنا هادي
      }
    });
  }
}}
      >
        {/* صورة الشخص الآخر */}
        <Image 
          source={
            otherParticipant?.profile_image 
              ? { uri: `${STORAGE_URL}${otherParticipant.profile_image}` } 
              : require('../../../assets/images/logo.png')
          } 
          style={styles.avatar} 
        />

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.userName} numberOfLines={1}>
              {otherParticipant?.first_name} {otherParticipant?.last_name}
            </Text>
            {lastMsg && (
              <Text style={styles.time}>{formatTime(lastMsg.created_at)}</Text>
            )}
          </View>

          <View style={styles.messageRow}>
            <Text style={[styles.lastMessage, lastMsg?.is_read === 0 && lastMsg?.sender_id !== user?.id && styles.unreadText]} numberOfLines={1}>
              {lastMsg ? lastMsg.body : "Aucun message pour l'instant"}
            </Text>
            
            {/* دائرة زرقاء إذا كان هناك ميساج غير مقروء */}
            {lastMsg?.is_read === 0 && lastMsg?.sender_id !== user?.id && (
              <View style={styles.unreadBadge} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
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
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubble-ellipses-outline" size={80} color="#CBD5E1" />
            <Text style={styles.emptyText}>Aucune discussion.</Text>
            <Text style={styles.emptySubtext}>Cliquez sur le "+" pour commencer.</Text>
          </View>
        }
      />

      {/* بوطون عائم لإضافة محادثة جديدة */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => router.push("/(drawer)/messages/new")}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingVertical: 10 },
  
  conversationCard: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F1F5F9',
  },
  
  content: {
    flex: 1,
    marginLeft: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
  },
  
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    maxWidth: '75%',
  },
  
  time: {
    fontSize: 12,
    color: '#94A3B8',
  },
  
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  lastMessage: {
    fontSize: 14,
    color: '#64748B',
    maxWidth: '90%',
  },
  
  unreadText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  
  unreadBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
    paddingHorizontal: 40,
  },
  
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#64748B',
    marginTop: 10,
  },
  
  emptySubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 5,
  },

  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: Colors.primary,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  }
});