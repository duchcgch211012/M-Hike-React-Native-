// PHẦN F: VIEW HIKE DETAILS
// PHẦN G: SHOW LOCATION ON MAP

import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState, } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { deleteHike, fetchHikeById } from '../database';

export default function HikeDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  const [loading, setLoading] = useState(true);
  const [hike, setHike] = useState<any>(null);

  const loadHikeData = useCallback(async () => {
    try {
      const hikeData = await fetchHikeById(Number(id));
      setHike(hikeData);
    } catch (_error) {
      console.error("Lỗi khi load dữ liệu:", _error);
      Alert.alert("❌ Lỗi", "Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadHikeData();
  }, [loadHikeData]);

  const handleDelete = () => {
    Alert.alert(
      "⚠️ Confirm deletion",
      `Are you sure you want to delete? "${hike.name}"?`,
      [
        { text: "Cancle", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteHike(Number(id));
              Alert.alert("✅ Success", "Trip deleted.");
              router.back();
            } catch (_error) {
              Alert.alert("❌ Error", "Cannot delete.");
            }
          }
        }
      ]
    );
  };

  // Parse GPS coordinates
  const getCoordinates = () => {
    if (!hike?.location) return null;
    const coords = hike.location.split(',').map((c: string) => parseFloat(c.trim()));
    if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
      return { latitude: coords[0], longitude: coords[1] };
    }
    return null;
  };

  const coordinates = getCoordinates();

  // Open in Google Maps
  const openInMaps = () => {
    if (coordinates) {
      const url = `https://www.google.com/maps/search/?api=1&query=${coordinates.latitude},${coordinates.longitude}`;
      Linking.openURL(url);
    } else {
      Alert.alert("ℹ️ Notice", "No GPS coordinates to display on map.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!hike) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>❌ No data found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Photo */}
      {hike.photoUri && (
        <Image source={{ uri: hike.photoUri }} style={styles.heroImage} />
      )}

      {/* Title & Badge */}
      <View style={styles.header}>
        <Text style={styles.title}>{hike.name}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{hike.difficulty}</Text>
        </View>
      </View>

      {/* Info Card */}
      <View style={styles.card}>
        <InfoRow icon="📍" label="Location" value={hike.location} />
        <InfoRow icon="📅" label="Departure date" value={hike.date} />
        <InfoRow icon="🚗" label="Parking lot" value={hike.parking} />
        <InfoRow icon="📏" label="Length" value={`${hike.length} km`} />
        <InfoRow icon="⏱️" label="Estimated time" value={hike.estimatedTime} />
        <InfoRow icon="🎒" label="Necessary equipment" value={hike.equipmentNeeded} />
        {hike.description && (
          <View style={styles.descriptionSection}>
            <Text style={styles.descriptionLabel}>📝 Describe:</Text>
            <Text style={styles.descriptionText}>{hike.description}</Text>
          </View>
        )}
      </View>

      {/* MAP - PHẦN G: Show location on map */}
      {coordinates && (
        <View style={styles.mapSection}>
          <Text style={styles.mapTitle}>🗺️ Location on map</Text>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: coordinates.latitude,
              longitude: coordinates.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
          >
            <Marker
              coordinate={coordinates}
              title={hike.name}
              description={hike.location}
            />
          </MapView>
          <TouchableOpacity style={styles.openMapsButton} onPress={openInMaps}>
            <Text style={styles.openMapsText}>🗺️ Open in Google Maps</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.editButton} 
          onPress={() => router.push(`/edit-hike?id=${id}`)}
        >
          <Text style={styles.buttonText}>✏️ Update</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.buttonText}>🗑️ Delete</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Helper component
const InfoRow = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoIcon}>{icon}</Text>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 18, color: '#FF3B30', marginBottom: 20 },
  backButton: { backgroundColor: '#007AFF', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  backButtonText: { color: 'white', fontWeight: 'bold' },
  heroImage: { width: '100%', height: 250, resizeMode: 'cover' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', flex: 1 },
  badge: { backgroundColor: '#007AFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  badgeText: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  card: { backgroundColor: 'white', margin: 15, padding: 20, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  infoIcon: { fontSize: 24, marginRight: 15 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 14, color: '#999', marginBottom: 4 },
  infoValue: { fontSize: 16, color: '#333', fontWeight: '500' },
  descriptionSection: { marginTop: 10 },
  descriptionLabel: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  descriptionText: { fontSize: 15, color: '#666', lineHeight: 22 },
  mapSection: { margin: 15, marginTop: 0 },
  mapTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  map: { width: '100%', height: 250, borderRadius: 12 },
  openMapsButton: { backgroundColor: '#34C759', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  openMapsText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  actionButtons: { flexDirection: 'row', gap: 10, padding: 15 },
  editButton: { flex: 1, backgroundColor: '#FF9500', padding: 16, borderRadius: 10, alignItems: 'center' },
  deleteButton: { flex: 1, backgroundColor: '#FF3B30', padding: 16, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});