import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../../constants/Colors';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';

const STORAGE_URL = "https://latrice-untiled-raiden.ngrok-free.dev/storage/";

export default function ChatDetailScreen() {
  const { id, name, image } = useLocalSearchParams(); // استقبلنا الصورة هنا
  const { user } = useAuth();
  const router = useRouter();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (id && id !== 'new' && id !== 'undefined') {
      fetchMessages();
      markConversationAsRead();
    }
  }, [id]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/conversations/${id}/messages`);
      setMessages(res.data.data.data.reverse() || []);
    } catch (err) { console.log(err); } finally { setLoading(false); }
  };

  const markConversationAsRead = async () => {
    try { await api.put(`/conversations/${id}/mark-as-read`); } catch (e) {}
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || sending || !id || id === 'new') return;
    setSending(true);
    try {
      const res = await api.post(`/conversations/${id}/messages`, { body: newMessage.trim() });
      if (res.data.success) {
        setMessages(prev => [...prev, res.data.data]);
        setNewMessage('');
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    } catch (err) { console.log(err); } finally { setSending(false); }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMine = Number(item.sender?.id) === Number(user?.id);
    return (
      <View key={item.id} style={[styles.bubble, isMine ? styles.myBubble : styles.theirBubble]}>
        <Text style={[styles.messageText, { color: isMine ? '#fff' : '#1E293B' }]}>{item.body}</Text>
        <Text style={[styles.timeText, { color: isMine ? 'rgba(255,255,255,0.7)' : '#94A3B8' }]}>
          {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  if (id === 'new') return null;

return (
  <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90} style={styles.container}>
    
    <Stack.Screen 
      options={{ 
        headerShown: true,
        headerTitleAlign: 'left',
        
        // 🟢 1. هاد الجزء هو اللي كيحيد اللوقو القديم وكيدير سهم الرجوع
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 10, marginRight: 5 }}>
            <Ionicons name="arrow-back" size={24} color={Colors.primary} />
          </TouchableOpacity>
        ),

        // 🟢 2. هاد الجزء فيه صورة البروفايل والسمية
        headerTitle: () => (
          <View style={styles.headerContainer}>
            <Image 
              source={image ? { uri: `${STORAGE_URL}${image}` } : require('../../../assets/images/logo.png')} 
              style={styles.headerAvatar} 
            />
            <View>
              <Text style={styles.headerName} numberOfLines={1}>{name}</Text>
              <Text style={styles.headerStatus}>En ligne</Text>
            </View>
          </View>
        ),

        headerRight: () => (
          <View style={{ flexDirection: 'row', marginRight: 10 }}>
              <TouchableOpacity style={{ marginRight: 15 }}><Ionicons name="call-outline" size={22} color={Colors.primary} /></TouchableOpacity>
              <TouchableOpacity><Ionicons name="videocam-outline" size={24} color={Colors.primary} /></TouchableOpacity>
          </View>
        )
      }} 
    />

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      <View style={styles.inputContainer}>
        <TextInput style={styles.input} placeholder="Message..." value={newMessage} onChangeText={setNewMessage} multiline />
        <TouchableOpacity style={[styles.sendButton, !newMessage.trim() && styles.disabledButton]} onPress={sendMessage} disabled={!newMessage.trim() || sending}>
          {sending ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="send" size={20} color="#fff" />}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // 🟢 ستايل الـ Navbar
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -10, // باش يقرب لـ Back button
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 10,
    backgroundColor: '#E5E7EB',
  },
  headerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    width: 150,
  },
  headerStatus: {
    fontSize: 11,
    color: '#10B981', // لون أخضر
    fontWeight: '600',
  },

  messagesList: { paddingHorizontal: 15, paddingVertical: 20 },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 20, marginBottom: 10, elevation: 1 },
  myBubble: { alignSelf: 'flex-end', backgroundColor: Colors.primary, borderBottomRightRadius: 2 },
  theirBubble: { alignSelf: 'flex-start', backgroundColor: '#fff', borderBottomLeftRadius: 2, borderWidth: 1, borderColor: '#E5E7EB' },
  messageText: { fontSize: 16, lineHeight: 22 },
  timeText: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  inputContainer: { flexDirection: 'row', padding: 10, backgroundColor: '#fff', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  input: { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 25, paddingHorizontal: 15, paddingVertical: 8, marginRight: 10, fontSize: 16 },
  sendButton: { width: 45, height: 45, borderRadius: 22.5, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  disabledButton: { backgroundColor: '#D1D5DB' },
});