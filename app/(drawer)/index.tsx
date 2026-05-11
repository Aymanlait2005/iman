import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen() {
  const { user } = useAuth();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.welcomeBox}>
        <Text style={styles.greeting}>Bonjour 👋</Text>
        <Text style={styles.userName}>{user?.first_name} {user?.last_name}</Text>
        <Text style={styles.subtitle}>Bienvenue sur votre tableau de bord Guidly.</Text>
      </View>

      {/* تقدر تزيد هنا Cards أو إحصائيات */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Statistiques</Text>
        <Text style={styles.cardContent}>Vous n'avez pas encore de messages.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  welcomeBox: { marginTop: 10, marginBottom: 30 },
  greeting: { fontSize: 16, color: '#666' },
  userName: { fontSize: 26, fontWeight: 'bold', color: Colors.primary },
  subtitle: { fontSize: 14, color: '#888', marginTop: 5 },
  card: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#eee'
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  cardContent: { color: '#666' }
});