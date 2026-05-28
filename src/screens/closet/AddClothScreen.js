import React, { useState, useCallback } from 'react';
import {
  View, Text, Image, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { uploadClothImage, addCloth } from '../../services/clothService';
import { removeBackground } from '../../services/removeBgService';
import { analyzeClothImage } from '../../services/visionService';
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
  const [analyzing, setAnalyzing] = useState(false);
  const [removingBg, setRemovingBg] = useState(false);
  const [aiUsed, setAiUsed] = useState(false);

  useFocusEffect(useCallback(() => {
    setImageUri(null);
    setCategory('상의');
    setSubcategory('');
    setSelectedColors([]);
    setSelectedTags([]);
    setAiUsed(false);
  }, []));

  async function pickImage(useCamera) {
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        return Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다.');
      }
    }
    const options = { mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [3, 4] };
    const result = useCamera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setAiUsed(false);
    }
  }

  async function runAiAnalysis() {
    if (!imageUri) return Alert.alert('사진 필요', '먼저 옷 사진을 선택해주세요');
    try {
      setAnalyzing(true);
      const result = await analyzeClothImage(imageUri);

      if (result.category) {
        setCategory(result.category);
        if (result.subcategory) setSubcategory(result.subcategory);
      }
      if (result.colors?.length > 0) {
        setSelectedColors(result.colors);
      }
      setAiUsed(true);
    } catch (e) {
      console.log('[AI] 자동 분류 실패, 수동 입력으로 전환:', e.message);
    } finally {
      setAnalyzing(false);
    }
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
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate('ClosetMain');
      }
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
          <TouchableOpacity style={styles.placeholder} activeOpacity={0.7}
            onPress={() => Alert.alert('옷 사진 추가', '어떻게 추가할까요?', [
              { text: '📷 카메라 촬영', onPress: () => pickImage(true) },
              { text: '🖼️ 갤러리에서 선택', onPress: () => pickImage(false) },
              { text: '취소', style: 'cancel' },
            ])}>
            <Text style={{ fontSize: 40, marginBottom: S.sm }}>📷</Text>
            <Text style={T.caption}>탭하여 옷 사진을 추가하세요</Text>
          </TouchableOpacity>
        )}
        <View style={[T.row, { gap: S.sm, marginTop: S.md }]}>
          <TouchableOpacity style={styles.imgBtn} onPress={() => pickImage(true)}>
            <Text style={styles.imgBtnText}>📷 카메라</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imgBtn} onPress={() => pickImage(false)}>
            <Text style={styles.imgBtnText}>🖼️ 갤러리</Text>
          </TouchableOpacity>
          {imageUri && (
            <>
              <TouchableOpacity style={[styles.imgBtn, { backgroundColor: COLORS.primaryLight }]} onPress={runAiAnalysis} disabled={analyzing}>
                <Text style={[styles.imgBtnText, { color: COLORS.primary }]}>{analyzing ? '분석중...' : '🤖 AI 분류'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.imgBtn, { backgroundColor: COLORS.successLight }]} onPress={handleRemoveBg} disabled={removingBg}>
                <Text style={[styles.imgBtnText, { color: COLORS.success }]}>{removingBg ? '처리중...' : '✂️ 배경 제거'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* AI 분석 상태 */}
      {analyzing && (
        <View style={styles.aiBanner}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.aiBannerText}>AI가 옷을 분석하고 있어요...</Text>
        </View>
      )}

      {aiUsed && !analyzing && (
        <View style={styles.aiSuccessBanner}>
          <Text style={{ fontSize: 16 }}>🤖</Text>
          <Text style={styles.aiSuccessText}>AI가 자동으로 분류했어요! 틀리면 수정해주세요</Text>
        </View>
      )}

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

  // AI 배너
  aiBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginTop: S.xl, padding: 14, borderRadius: R.md,
    backgroundColor: COLORS.primaryLight,
  },
  aiBannerText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  aiSuccessBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginTop: S.xl, padding: 14, borderRadius: R.md,
    backgroundColor: COLORS.successLight,
  },
  aiSuccessText: { fontSize: 13, color: COLORS.success, fontWeight: '500', flex: 1 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: S.md },
  colorCircle: { width: 36, height: 36, borderRadius: 18 },
  whiteCircle: { borderWidth: 1.5, borderColor: COLORS.border },
  colorSelected: { borderWidth: 3, borderColor: COLORS.primary, transform: [{ scale: 1.1 }] },
});
