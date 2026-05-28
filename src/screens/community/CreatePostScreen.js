import React, { useState } from 'react';
import { View, Text, TextInput, Image, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { uploadClothImage } from '../../services/clothService';
import { createPost } from '../../services/postService';
import { COLORS } from '../../utils/constants';
import { T, S, R } from '../../utils/theme';

export default function CreatePostScreen({ navigation }) {
  const { user } = useAuth();
  const [imageUri, setImageUri] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  async function pickImage() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, allowsEditing: true });
    if (!r.canceled) setImageUri(r.assets[0].uri);
  }

  async function handlePost() {
    if (!imageUri) return Alert.alert('사진 필요', '코디 사진을 선택해주세요');
    try {
      setLoading(true);
      const { downloadURL } = await uploadClothImage(user.uid, imageUri);
      await createPost(user, { imageUrl: downloadURL, description: description.trim() });
      Alert.alert('공유 완료', '코디가 공유되었습니다');
      navigation.goBack();
    } catch (e) { Alert.alert('공유 실패', e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <View style={[T.screenWhite, T.center]}><ActivityIndicator size="large" color={COLORS.primary} /><Text style={[T.caption, { marginTop: S.md }]}>공유 중...</Text></View>;

  return (
    <View style={[T.screenWhite, { padding: S.xl }]}>
      <TouchableOpacity style={styles.imageArea} onPress={pickImage} activeOpacity={0.7}>
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} /> : (
          <View style={styles.placeholder}>
            <Text style={{ fontSize: 40, marginBottom: S.sm }}>📸</Text>
            <Text style={[T.body, { fontWeight: '600', color: COLORS.textSecondary }]}>코디 사진 선택</Text>
            <Text style={[T.small, { marginTop: S.xs }]}>탭하여 갤러리에서 선택</Text>
          </View>
        )}
      </TouchableOpacity>
      <TextInput style={[T.input, { minHeight: 80, textAlignVertical: 'top', marginTop: S.xl }]}
        placeholder="오늘의 코디를 소개해주세요..." placeholderTextColor={COLORS.textTertiary}
        value={description} onChangeText={setDescription} multiline maxLength={200} />
      <TouchableOpacity style={[T.btnPrimary, { marginTop: S.xl }]} onPress={handlePost}>
        <Text style={T.btnPrimaryLabel}>공유하기</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  imageArea: { alignItems: 'center' },
  preview: { width: '100%', height: 300, borderRadius: R.lg },
  placeholder: {
    width: '100%', height: 300, borderRadius: R.lg, backgroundColor: COLORS.inputBg,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed',
  },
});
