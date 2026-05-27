import React, { useState } from 'react';
import {
  View, Text, Image, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { uploadClothImage, addCloth } from '../../services/clothService';
import { removeBackground } from '../../services/removeBgService';
import { COLORS, SUBCATEGORIES, CATEGORY_LIST, TPO_TAGS, COLOR_OPTIONS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function AddClothScreen({ navigation }) {
  const { user } = useAuth();
  const [imageUri, setImageUri] = useState(null);
  const [category, setCategory] = useState('상의');
  const [subcategory, setSubcategory] = useState('');
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [removingBg, setRemovingBg] = useState(false);

  async function pickImage(useCamera) {
    const options = { mediaTypes: ['images'], quality: 0.8 };
    const result = useCamera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled) setImageUri(result.assets[0].uri);
  }

  async function handleRemoveBg() {
    if (!imageUri) return;
    try { setRemovingBg(true); setImageUri(await removeBackground(imageUri)); }
    catch (e) { Alert.alert('배경 제거 실패', e.message); }
    finally { setRemovingBg(false); }
  }

  async function handleSave() {
    if (!imageUri) return Alert.alert('사진 필요', '옷 사진을 선택해주세요');
    if (!subcategory) return Alert.alert('분류 필요', '세부 카테고리를 선택해주세요');
    try {
      setLoading(true);
      const { downloadURL, publicId } = await uploadClothImage(user.uid, imageUri);
      await addCloth(user.uid, { imageUrl: downloadURL, publicId, category, subcategory, colors: selectedColors, tags: selectedTags });
      Alert.alert('등록 완료', '옷이 옷장에 추가되었습니다');
      navigation.goBack();
    } catch (e) { Alert.alert('등록 실패', e.message); }
    finally { setLoading(false); }
  }

  if (loading) {
    return <View style={[T.screenWhite, T.center]}><ActivityIndicator size="large" color={COLORS.primary} /><Text style={[T.caption, { marginTop: S.md }]}>옷장에 등록 중...</Text></View>;
  }

  const categories = CATEGORY_LIST.filter((c) => c !== '전체');

  return (
    <ScrollView style={T.screenWhite} contentContainerStyle={{ padding: S.xl, paddingBottom: 40 }}>
      {/* 이미지 */}
      <View style={styles.imageSection}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={{ fontSize: 40, marginBottom: S.sm }}>📷</Text>
            <Text style={T.caption}>옷 사진을 선택하세요</Text>
          </View>
        )}
        <View style={[T.row, { gap: S.sm, marginTop: S.md }]}>
          <TouchableOpacity style={styles.imgBtn} onPress={() => pickImage(true)}>
            <Text style={styles.imgBtnText}>카메라</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imgBtn} onPress={() => pickImage(false)}>
            <Text style={styles.imgBtnText}>갤러리</Text>
          </TouchableOpacity>
          {imageUri && (
            <TouchableOpacity style={[styles.imgBtn, { backgroundColor: COLORS.successLight }]} onPress={handleRemoveBg} disabled={removingBg}>
              <Text style={[styles.imgBtnText, { color: COLORS.success }]}>{removingBg ? '처리중...' : '배경 제거'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 카테고리 */}
      <Text style={[T.sectionTitle, { marginTop: S.xl }]}>카테고리</Text>
      <View style={styles.chipRow}>
        {categories.map((c) => (
          <TouchableOpacity key={c} style={[T.chip, category === c && T.chipActive]} onPress={() => { setCategory(c); setSubcategory(''); }}>
            <Text style={[T.chipText, category === c && T.chipTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 서브카테고리 */}
      <Text style={[T.sectionTitle, { marginTop: S.xl }]}>세부 분류</Text>
      <View style={styles.chipRow}>
        {(SUBCATEGORIES[category] || []).map((s) => (
          <TouchableOpacity key={s} style={[T.chip, subcategory === s && T.chipActive]} onPress={() => setSubcategory(s)}>
            <Text style={[T.chipText, subcategory === s && T.chipTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 색상 */}
      <Text style={[T.sectionTitle, { marginTop: S.xl }]}>색상</Text>
      <View style={styles.colorRow}>
        {COLOR_OPTIONS.map((c) => (
          <TouchableOpacity key={c.value}
            style={[styles.colorCircle, { backgroundColor: c.value }, c.value === '#FFFFFF' && styles.whiteCircle, selectedColors.includes(c.label) && styles.colorSelected]}
            onPress={() => setSelectedColors((p) => p.includes(c.label) ? p.filter((x) => x !== c.label) : [...p, c.label])}
          />
        ))}
      </View>

      {/* TPO */}
      <Text style={[T.sectionTitle, { marginTop: S.xl }]}>TPO 태그</Text>
      <View style={styles.chipRow}>
        {Object.values(TPO_TAGS).map((tag) => (
          <TouchableOpacity key={tag} style={[T.chip, selectedTags.includes(tag) && T.chipActive]}
            onPress={() => setSelectedTags((p) => p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag])}>
            <Text style={[T.chipText, selectedTags.includes(tag) && T.chipTextActive]}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[T.btnPrimary, { marginTop: S.xxxl }]} onPress={handleSave}>
        <Text style={T.btnPrimaryLabel}>옷장에 추가</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  imageSection: { alignItems: 'center' },
  preview: { width: 200, height: 200, borderRadius: R.lg, backgroundColor: COLORS.placeholder },
  placeholder: {
    width: 200, height: 200, borderRadius: R.lg, backgroundColor: COLORS.inputBg,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed',
  },
  imgBtn: { paddingHorizontal: S.lg, paddingVertical: S.sm, borderRadius: R.sm, backgroundColor: COLORS.inputBg },
  imgBtnText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: S.md },
  colorCircle: { width: 36, height: 36, borderRadius: 18 },
  whiteCircle: { borderWidth: 1.5, borderColor: COLORS.border },
  colorSelected: { borderWidth: 3, borderColor: COLORS.primary, transform: [{ scale: 1.1 }] },
});
