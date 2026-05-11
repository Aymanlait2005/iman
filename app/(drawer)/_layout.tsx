import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView, DrawerItemList, DrawerToggleButton } from '@react-navigation/drawer';
import { Drawer } from 'expo-router/drawer';
import React from 'react';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';

const STORAGE_URL = "https://latrice-untiled-raiden.ngrok-free.dev/storage/";

function CustomDrawerContent(props: any) {
  
  const { user, logout } = useAuth();
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <DrawerContentScrollView {...props}>
        <View style={styles.drawerHeader}>
          {
  user?.profile_image ? (
    <Image
      source={{ uri: `${STORAGE_URL}${user.profile_image}` }}
      style={styles.drawerAvatar}
    />
  ) : (
    <View style={styles.avatarPlaceholder}>
      <Text style={styles.avatarText}>
        {`${user?.first_name?.charAt(0) || ''}${user?.last_name?.charAt(0) || ''}`}
      </Text>
    </View>
  )
}
          <Text style={styles.userName}>{user?.first_name} {user?.last_name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
        <Text style={styles.logoutText}>Déconnexion</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function DrawerLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
  headerShown: true,
  headerStyle: {
    backgroundColor: '#FFFFFF',
    height: Platform.OS === 'ios' ? 110 : 75,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    elevation: 0,
    shadowOpacity: 0,
  },

  headerTitle: '',

  // LOGO LEFT
  headerLeft: () => (
    <View style={{ paddingLeft: 18 }}>
      <Image
        source={require('../../assets/images/logo.png')}
        style={{
          width: 95,
          height: 38,
          resizeMode: 'contain',
        }}
      />
    </View>
  ),

  // MENU RIGHT
  headerRight: () => (
    <View style={{ paddingRight: 10 }}>
      <DrawerToggleButton tintColor="#0F172A" />
    </View>
  ),

  drawerActiveTintColor: Colors.primary,
  drawerInactiveTintColor: '#64748B',

  drawerLabelStyle: {
    marginLeft: -10,
    fontWeight: '600',
    fontSize: 15,
  },

  drawerStyle: {
    backgroundColor: '#FFFFFF',
    width: 290,
  },
}}
      >
        <Drawer.Screen name="messages/new" options={{ headerShown: true, drawerItemStyle: { display: 'none' }, title: 'Nouveau Message'}}/>
        <Drawer.Screen name="index" options={{ drawerLabel: 'Accueil', drawerIcon: ({color}) => <Ionicons name="home-outline" size={22} color={color} /> }} />
        <Drawer.Screen name="profile" options={{ drawerLabel: 'Mon Profil', drawerIcon: ({color}) => <Ionicons name="person-outline" size={22} color={color} /> }} />
        <Drawer.Screen name="messages/index" options={{ drawerLabel: 'Messages', drawerIcon: ({color}) => <Ionicons name="chatbubbles-outline" size={22} color={color} /> }} />
        <Drawer.Screen name="change-password" options={{ drawerLabel: 'Sécurité', drawerIcon: ({color}) => <Ionicons name="key-outline" size={22} color={color} /> }} />
        // فـ ملف app/(drawer)/_layout.tsx



<Drawer.Screen
  name="messages/[id]"
  options={{
    drawerItemStyle: { display: 'none' },
    headerShown: true,
    title: 'Discussion',
  }}
/>
        <Drawer.Screen name="settings" options={{ drawerLabel: 'Paramètres', drawerIcon: ({color}) => <Ionicons name="settings-outline" size={22} color={color} /> }} />
      </Drawer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  // تنسيق اللوقو والمنيو على اليسار
drawerHeader: {
  paddingVertical: 35,
  paddingHorizontal: 20,
  borderBottomLeftRadius: 25,
  borderBottomRightRadius: 25,
  marginBottom: 15,
  alignItems: 'center',
},

drawerAvatar: {
  width: 82,
  height: 82,
  borderRadius: 41,
  marginBottom: 14,
  borderWidth: 3,
  borderColor: '#FFFFFF',
},

avatarPlaceholder: {
  width: 82,
  height: 82,
  borderRadius: 41,
  backgroundColor: '#2563EB',
  justifyContent: 'center',
  alignItems: 'center',
  marginBottom: 14,
},

avatarText: {
  color: '#FFFFFF',
  fontSize: 28,
  fontWeight: '700',
},

userName: {
  fontSize: 18,
  fontWeight: '700',
  color: '#0F172A',
  marginBottom: 4,
},

userEmail: {
  fontSize: 13,
  color: '#64748B',
},

logoutButton: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: 18,
  paddingHorizontal: 20,
  margin: 15,
  borderRadius: 16,
  backgroundColor: '#FEF2F2',
},

logoutText: {
  marginLeft: 12,
  fontSize: 15,
  color: '#DC2626',
  fontWeight: '700',
},

  // تنسيق البوطون اللي على اليمين



  // Sidebar Styles

});