// PHẦN F: STORE, VIEW AND DELETE HIKE DETAILS
import { Link, router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { deleteAllHikes, deleteHike, fetchHikes, init, searchHikesByName } from '../../database';

interface Hike {
  id: number;
  name: string;
  location: string;
  date: string;
  length: number;
  difficulty: string;
  estimatedTime: string;
  equipmentNeeded: string;
  photoUri?: string;
}

export default function HomeScreen() {
  const [hikes, setHikes] = useState<Hike[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadHikes = useCallback(async () => {
    try {
      const hikesFromDB = await fetchHikes() as Hike[];
      setHikes(hikesFromDB);
    } catch (_error) {
      console.error("Error when load list:", _error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      init().then(() => {
        loadHikes();
      }).catch(err => console.log("Error initializing DB:", err));
    }, [loadHikes])
  );

  // SEARCH - Auto search when typing
  const handleSearchInput = async (text: string) => {
    setSearchQuery(text);
    
    if (!text.trim()) {
      loadHikes();
      return;
    }
    
    try {
      const results = await searchHikesByName(text) as Hike[];
      setHikes(results);
    } catch (_error) {
      console.error("Search error:", _error);
    }
  };

  // DELETE ONE
  const handleDelete = (id: number, name: string) => {
    Alert.alert(
      "⚠️ Confirm deletion",
      `Are you sure you want to delete? "${name}"?`,
      [
        { text: "Cancle", style: "cancel" },
        {
          text: "Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteHike(id);
              Alert.alert("✅ Success", "Trip deleted.");
              loadHikes();
            } catch (_error) {
              Alert.alert("❌ Error", "Cannot be deleted.");
            }
          }
        }
      ]
    );
  };

  // DELETE ALL
  const handleDeleteAll = () => {
    if (hikes.length === 0) {
      Alert.alert("ℹ️ Notification", "No data to delete.");
      return;
    }
    Alert.alert(
      "⚠️ Delete all",
      `Delete ${hikes.length} trip?\n\n⚠️ Cannot be undone!`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete all",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAllHikes();
              Alert.alert("✅ Success", "Database reset.");
              loadHikes();
            } catch (_error) {
              Alert.alert("❌ Error", "Cannot be Delete.");
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🏔️ M-Hike</Text>
        <Text style={styles.headerSubtitle}>Cross-Platform Hike Manager</Text>
      </View>

      <Link href="/add-hike" asChild>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>➕  
                            Add new trip</Text>
        </TouchableOpacity>
      </Link>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search..."
          value={searchQuery}
          onChangeText={handleSearchInput}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity 
            style={styles.clearButton} 
            onPress={() => handleSearchInput('')}
          >
            <Text style={styles.clearButtonText}>✖</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.statsBar}>
        <Text style={styles.statsText}>📊 Total: {hikes.length}</Text>
        {hikes.length > 0 && (
          <TouchableOpacity onPress={handleDeleteAll}>
            <Text style={styles.deleteAllText}>🗑️ Delete all</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={hikes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card}
            onPress={() => router.push(`/hike-details?id=${item.id}`)}
          >
            {item.photoUri && (
              <Image source={{ uri: item.photoUri }} style={styles.cardImage} />
            )}
            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.difficulty}</Text>
                </View>
              </View>

              <Text style={styles.infoText}>📍 {item.location}</Text>
              <Text style={styles.infoText}>📅 {item.date}</Text>
              <Text style={styles.infoText}>📏 {item.length} km • ⏱️ {item.estimatedTime}</Text>

              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={styles.viewButton} 
                  onPress={() => router.push(`/hike-details?id=${item.id}`)}
                >
                  <Text style={styles.actionText}>👁️ View</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.editButton} 
                  onPress={() => router.push(`/edit-hike?id=${item.id}`)}
                >
                  <Text style={styles.actionText}>✏️ Update</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.deleteButton} 
                  onPress={() => handleDelete(item.id, item.name)}
                >
                  <Text style={styles.actionText}>🗑️ Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🏔️</Text>
            <Text style={styles.emptyText}>No trip yet</Text>
            <Text style={styles.emptySubtext}>Enter ➕ Add New Trip</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 15 },
  header: { marginBottom: 15 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#007AFF' },
  headerSubtitle: { fontSize: 14, color: '#666' },
  addButton: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  addButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  searchContainer: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  searchInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, backgroundColor: 'white' },
  clearButton: { backgroundColor: '#FF3B30', padding: 12, borderRadius: 8, justifyContent: 'center' },
  clearButtonText: { color: 'white', fontWeight: 'bold' },
  statsBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statsText: { fontSize: 14, fontWeight: '600', color: '#333' },
  deleteAllText: { fontSize: 14, fontWeight: 'bold', color: '#FF3B30' },
  card: { backgroundColor: 'white', borderRadius: 12, marginBottom: 12, overflow: 'hidden', elevation: 3 },
  cardImage: { width: '100%', height: 150, resizeMode: 'cover' },
  cardContent: { padding: 15 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', flex: 1 },
  badge: { backgroundColor: '#007AFF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  badgeText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  infoText: { fontSize: 14, color: '#666', marginTop: 4 },
  actionButtons: { flexDirection: 'row', gap: 8, marginTop: 12 },
  viewButton: { flex: 1, backgroundColor: '#007AFF', padding: 10, borderRadius: 8, alignItems: 'center' },
  editButton: { flex: 1, backgroundColor: '#FF9500', padding: 10, borderRadius: 8, alignItems: 'center' },
  deleteButton: { flex: 1, backgroundColor: '#FF3B30', padding: 10, borderRadius: 8, alignItems: 'center' },
  actionText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  emptyContainer: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 60 },
  emptyText: { fontSize: 18, color: '#999', fontWeight: 'bold', marginTop: 10 },
  emptySubtext: { fontSize: 14, color: '#bbb', marginTop: 5 },
});