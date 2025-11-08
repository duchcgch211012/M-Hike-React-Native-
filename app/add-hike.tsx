
// PHẦN E: ENTER HIKE DETAILS + CONFIRMATION
// PHẦN G: ADDITIONAL FEATURES (GPS + CAMERA)


import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useState, } from 'react';
import {
  Alert,
  Image, KeyboardAvoidingView, Platform,
  ScrollView,
  StyleSheet,
  Text, TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { insertHike } from '../database';

export default function AddHikeScreen() {
  const router = useRouter();
  
  // Required fields
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [parking, setParking] = useState('');
  const [length, setLength] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [description, setDescription] = useState('');
  
  // 2 ADDITIONAL FIELDS
  const [estimatedTime, setEstimatedTime] = useState('');
  const [equipmentNeeded, setEquipmentNeeded] = useState('');

  // PHẦN G: Photo
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // Confirmation state
  const [showConfirmation, setShowConfirmation] = useState(false);

  // ============= PHẦN G: GPS LOCATION =============
  const handleGetLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('❌ Permission denied', 'Location access required.');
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
      Alert.alert('❌ Error', 'Unabale to get location');
    }
  };

  // ============= PHẦN G: CAMERA =============
  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('❌ Permission is denied', ' Camera permission require ');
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
      Alert.alert('✅ Success', 'Photo take!');
    }
  };

  // Pick from gallery
  const handlePickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      Alert.alert('✅ Success', 'image selected!');
    }
  };

  // ============= VALIDATION & CONTINUE =============
  const handleContinue = () => {
    if (!name.trim()) return Alert.alert("❌ Error", "Please enter Trip Name.");
    if (!location.trim()) return Alert.alert("❌ Error", "Please enter location ");
    if (!date.trim()) return Alert.alert("❌ Error", "Please enter Date");
    if (!parking.trim()) return Alert.alert("❌ Error", "Please enter Parking (Yes/No).");
    if (!length.trim()) return Alert.alert("❌ Error", "Please enter length.");
    if (!difficulty.trim()) return Alert.alert("❌ Error", "Please enter Difficulty.");
    if (!estimatedTime.trim()) return Alert.alert("❌ Error", "Please enter Time.");
    if (!equipmentNeeded.trim()) return Alert.alert("❌ Error", "Please enter device.");

    setShowConfirmation(true);
  };

  const handleEdit = () => setShowConfirmation(false);

  const handleConfirmSave = async () => {
    try {
      await insertHike(
        name, location, date, parking, 
        parseFloat(length) || 0, difficulty, description,
        estimatedTime, equipmentNeeded, photoUri as any
      );
      Alert.alert("✅ Success", "Trip added!");
      router.back();
    } catch (_err) {
      console.error(_err);
      Alert.alert("❌ Error", "Cannot save.");
    }
  };

  // ============= CONFIRMATION SCREEN =============
  if (showConfirmation) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.confirmTitle}>📋 Confirm information</Text>
        <Text style={styles.confirmSubtitle}>Check again before saving</Text>

        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.confirmImage} />
        )}

        <View style={styles.confirmCard}>
          <ConfirmRow label="🏔️ Trip name" value={name} />
          <ConfirmRow label="📍 Location" value={location} />
          <ConfirmRow label="📅 Date" value={date} />
          <ConfirmRow label="🚗 Parking" value={parking} />
          <ConfirmRow label="📏 Length" value={`${length} km`} />
          <ConfirmRow label="🎯 Difficulty" value={difficulty} />
          <ConfirmRow label="⏱️ Time" value={estimatedTime} />
          <ConfirmRow label="🎒 Device" value={equipmentNeeded} />
          {description.trim() && <ConfirmRow label="📝 Describe" value={description} />}
        </View>

        <View style={styles.confirmButtons}>
          <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
            <Text style={styles.buttonText}>✏️ Go back and edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleConfirmSave}>
            <Text style={styles.buttonText}>✅ Confirm save</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // ============= FORM SCREEN =============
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
      <Text style={styles.headerText}>➕ Add new trip</Text>
      <Text style={styles.requiredNote}>(*) = Required field</Text>

      {/* PHOTO SECTION */}
      <View style={styles.photoSection}>
        <Text style={styles.label}>📷 Trip photo (Part G - Camera)</Text>
        {photoUri ? (
          <View>
            <Image source={{ uri: photoUri }} style={styles.photo} />
            <TouchableOpacity style={styles.removePhotoButton} onPress={() => setPhotoUri(null)}>
              <Text style={styles.removePhotoText}>✖ Delete photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.photoButtons}>
            <TouchableOpacity style={styles.cameraButton} onPress={handleTakePhoto}>
              <Text style={styles.photoButtonText}>📸 Take a photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.galleryButton} onPress={handlePickImage}>
              <Text style={styles.photoButtonText}>🖼️ Select photo</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Text style={styles.label}>🏔️ Trip Name (*)</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="VD: Leo núi Fansipan" />
      
      <Text style={styles.label}>📍 Location (*)</Text>
      <View style={styles.locationContainer}>
        <TextInput 
          style={styles.locationInput} 
          value={location} 
          onChangeText={setLocation}
          placeholder="Enter location or use GPS"
        />
        <TouchableOpacity style={styles.gpsButton} onPress={handleGetLocation}>
          <Text style={styles.gpsButtonText}>📍 GPS</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>📅 Departure date (*)</Text>
      <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

      <Text style={styles.label}>🚗 Parking lot (*)</Text>
      <TextInput style={styles.input} value={parking} onChangeText={setParking} placeholder="Yes hoặc No" />

      <Text style={styles.label}>📏 Line length (km) (*)</Text>
      <TextInput style={styles.input} value={length} onChangeText={setLength} keyboardType="numeric" placeholder="VD: 15.5" />

      <Text style={styles.label}>🎯 Difficulty level (*)</Text>
      <TextInput style={styles.input} value={difficulty} onChangeText={setDifficulty} placeholder="Easy, Medium, Hard" />

      <Text style={styles.label}>⏱️ Estimated time (*)</Text>
      <TextInput style={styles.input} value={estimatedTime} onChangeText={setEstimatedTime} placeholder="VD: 4-5 hour" />

      <Text style={styles.label}>🎒 Necessary equipment (*)</Text>
      <TextInput style={styles.input} value={equipmentNeeded} onChangeText={setEquipmentNeeded} placeholder="VD: Hiking shoes, water" />

      <Text style={styles.label}>📝 Description (Optional)</Text>
      <TextInput style={[styles.input, styles.multilineInput]} value={description} onChangeText={setDescription} multiline numberOfLines={4} placeholder="Mô tả chi tiết..." />

      <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
        <Text style={styles.buttonText}>Continue →</Text>
      </TouchableOpacity>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Helper component
const ConfirmRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.confirmRow}>
    <Text style={styles.confirmLabel}>{label}:</Text>
    <Text style={styles.confirmValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  headerText: { fontSize: 24, fontWeight: 'bold', marginBottom: 5, color: '#007AFF' },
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
  continueButton: { backgroundColor: '#007AFF', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10, marginBottom: 30 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  confirmTitle: { fontSize: 26, fontWeight: 'bold', marginBottom: 5, color: '#007AFF', textAlign: 'center' },
  confirmSubtitle: { fontSize: 14, color: '#999', marginBottom: 20, textAlign: 'center' },
  confirmImage: { width: '100%', height: 200, borderRadius: 12, marginBottom: 20 },
  confirmCard: { backgroundColor: 'white', padding: 20, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, marginBottom: 20 },
  confirmRow: { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  confirmLabel: { fontSize: 14, color: '#666', marginBottom: 5, fontWeight: '600' },
  confirmValue: { fontSize: 16, color: '#333', fontWeight: '500' },
  confirmButtons: { flexDirection: 'row', gap: 10, marginBottom: 30 },
  editButton: { flex: 1, backgroundColor: '#FF9500', padding: 16, borderRadius: 10, alignItems: 'center' },
  saveButton: { flex: 1, backgroundColor: '#34C759', padding: 16, borderRadius: 10, alignItems: 'center' },
});