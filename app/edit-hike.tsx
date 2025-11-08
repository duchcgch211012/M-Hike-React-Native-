// PHẦN F: EDIT HIKE DETAILS

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState, } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView, Platform,
  ScrollView,
  StyleSheet,
  Text, TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { fetchHikeById, updateHike } from '../database';

export default function EditHikeScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [parking, setParking] = useState('');
  const [length, setLength] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [equipmentNeeded, setEquipmentNeeded] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // Load existing data
  const loadHikeData = useCallback(async () => {
    try {
      const hike = await fetchHikeById(Number(id));
      if (hike) {
        setName(hike.name);
        setLocation(hike.location);
        setDate(hike.date);
        setParking(hike.parking);
        setLength(hike.length.toString());
        setDifficulty(hike.difficulty);
        setDescription(hike.description || '');
        setEstimatedTime(hike.estimatedTime);
        setEquipmentNeeded(hike.equipmentNeeded);
        setPhotoUri(hike.photoUri);
      }
    } catch (_error) {
      console.error("Error loading data:", _error);
      Alert.alert("❌ Error", "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadHikeData();
  }, [loadHikeData]);

  // GPS
  const handleGetLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('❌ Permission denied', 'Location permission required.');
      return;
    }

    try {
      let currentLocation = await Location.getCurrentPositionAsync({});
      const lat = currentLocation.coords.latitude.toFixed(6);
      const lon = currentLocation.coords.longitude.toFixed(6);
      setLocation(`${lat}, ${lon}`);
      Alert.alert('✅ Success', 'GPS location acquired!');
    } catch (_error) {
      console.error("Error GPS:", _error);
      Alert.alert('❌ Error', 'Unable to get location.');
    }
  };

  // Camera
  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('❌ Permission denied', 'Camera permission required.');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      Alert.alert('✅ Success', 'Photo taken!');
    }
  };

  const handlePickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      Alert.alert('✅ Success', 'Image selected!');
    }
  };

  // Save changes
  const handleSave = async () => {
    if (!name.trim()) return Alert.alert("❌ Error", "Please enter Trip Name.");
    if (!location.trim()) return Alert.alert("❌ Error", "Please enter Location.");
    if (!date.trim()) return Alert.alert("❌ Error", "Please enter Departure Date.");
    if (!parking.trim()) return Alert.alert("❌ Error", "Please enter Parking Lot.");
    if (!length.trim()) return Alert.alert("❌ Error", "Please enter Length.");
    if (!difficulty.trim()) return Alert.alert("❌ Error", "Please enter Difficulty Level.");
    if (!estimatedTime.trim()) return Alert.alert("❌ Error", "Please enter Estimated Time.");
    if (!equipmentNeeded.trim()) return Alert.alert("❌ Error", "Please enter the required Device");

    try {
      await updateHike(
        Number(id),
        name, location, date, parking,
        parseFloat(length) || 0, difficulty, description,
        estimatedTime, equipmentNeeded, photoUri as any
      );
      Alert.alert("✅ Success", "Trip updated!");
      router.back();
    } catch (_err) {
      console.error(_err);
      Alert.alert("❌ Lỗi", "Unable to update.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView 
        style={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      <Text style={styles.headerText}>✏️ Fix your trip</Text>
      <Text style={styles.requiredNote}>(*) = Required field</Text>

      {/* PHOTO SECTION */}
      <View style={styles.photoSection}>
        <Text style={styles.label}>📷 Trip photo</Text>
        {photoUri ? (
          <View>
            <Image source={{ uri: photoUri }} style={styles.photo} />
            <TouchableOpacity style={styles.removePhotoButton} onPress={() => setPhotoUri(null)}>
              <Text style={styles.removePhotoText}>✖ Delete photos</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.photoButtons}>
            <TouchableOpacity style={styles.cameraButton} onPress={handleTakePhoto}>
              <Text style={styles.photoButtonText}>📸 Take a photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.galleryButton} onPress={handlePickImage}>
              <Text style={styles.photoButtonText}>🖼️ Select a photo</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Text style={styles.label}>🏔️ Trip Name (*)</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />
      
      <Text style={styles.label}>📍 Location (*)</Text>
      <View style={styles.locationContainer}>
        <TextInput 
          style={styles.locationInput} 
          value={location} 
          onChangeText={setLocation}
        />
        <TouchableOpacity style={styles.gpsButton} onPress={handleGetLocation}>
          <Text style={styles.gpsButtonText}>📍 GPS</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>📅 Departure date (*)</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} />

      <Text style={styles.label}>🚗 Parking lot  (*)</Text>
      <TextInput style={styles.input} value={parking} onChangeText={setParking} />

      <Text style={styles.label}>📏 Length (km) (*)</Text>
      <TextInput style={styles.input} value={length} onChangeText={setLength} keyboardType="numeric" />

      <Text style={styles.label}>🎯 Difficulty level (*)</Text>
      <TextInput style={styles.input} value={difficulty} onChangeText={setDifficulty} />

      <Text style={styles.label}>⏱️ Estimated time (*)</Text>
      <TextInput style={styles.input} value={estimatedTime} onChangeText={setEstimatedTime} />

      <Text style={styles.label}>🎒 Necessary equipment (*)</Text>
      <TextInput style={styles.input} value={equipmentNeeded} onChangeText={setEquipmentNeeded} />

      <Text style={styles.label}>📝 Description</Text>
      <TextInput style={[styles.input, styles.multilineInput]} value={description} onChangeText={setDescription} multiline numberOfLines={4} />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.buttonText}>💾 Save Changes</Text>
      </TouchableOpacity>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  headerText: { fontSize: 24, fontWeight: 'bold', marginBottom: 5, color: '#FF9500' },
  requiredNote: { fontSize: 14, color: '#999', marginBottom: 20 },
  label: { fontSize: 16, marginBottom: 8, fontWeight: '600', color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, marginBottom: 15, borderRadius: 8, fontSize: 16, backgroundColor: 'white' },
  multilineInput: { height: 100, textAlignVertical: 'top' },
  locationContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  locationInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, fontSize: 16, marginRight: 10, backgroundColor: 'white' },
  gpsButton: { backgroundColor: '#34C759', paddingHorizontal: 15, paddingVertical: 12, borderRadius: 8 },
  gpsButtonText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  photoSection: { marginBottom: 20 },
  photoButtons: { flexDirection: 'row', gap: 10 },
  cameraButton: { flex: 1, backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center' },
  galleryButton: { flex: 1, backgroundColor: '#5856D6', padding: 15, borderRadius: 8, alignItems: 'center' },
  photoButtonText: { color: 'white', fontWeight: 'bold' },
  photo: { width: '100%', height: 200, borderRadius: 8, marginBottom: 10 },
  removePhotoButton: { backgroundColor: '#FF3B30', padding: 10, borderRadius: 8, alignItems: 'center' },
  removePhotoText: { color: 'white', fontWeight: 'bold' },
  saveButton: { backgroundColor: '#FF9500', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10, marginBottom: 30 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});