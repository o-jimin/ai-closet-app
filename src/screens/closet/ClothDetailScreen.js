import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { deleteCloth } from '../../services/clothService';
import { COLORS } from '../../utils/constants';
import { T, S, R } from '../../utils/theme';

export default function ClothDetailScreen({ route, navigation }) {
  const { user } = useAuth();
  const { cloth } = route.params;

  async function handleDelete() {
    Alert.alert('삭제 확인', '이 옷을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: async () => {
        try { await deleteCloth(user.uid, cloth.id); navigation.goBack(); }
        catch (e) { Alert.alert('오류', e.message); }
      }},
    ]);
  }

  return (
    <ScrollView style={T.screenWhite} contentContainerStyle={{ paddingBottom: 40 }}>
      <Image source={{ uri: cloth.imageUrl }} style={styles.image} resizeMode="cover" />

      <View style={{ padding: S.xl }}>
        <View style={styles.badgeRow}>
          <View style={styles.badge}><Text style={styles.badgeText}>{cloth.category}</Text></View>
          <View style={[styles.badge, styles.badgeOutline]}><Text style={styles.badgeOutlineText}>{cloth.subcategory}</Text></View>
        </View>

        {cloth.colors?.length > 0 && (
          <View style={styles.infoBlock}>
            <Text style={T.caption}>색상</Text>
            <View style={[T.row, { gap: S.sm, marginTop: S.sm }]}>
              {cloth.colors.map((c) => (
                <View key={c} style={styles.colorTag}><Text style={styles.colorTagText}>{c}</Text></View>
              ))}
            </View>
          </View>
        )}

        {cloth.tags?.length > 0 && (
          <View style={styles.infoBlock}>
            <Text style={T.caption}>TPO</Text>
            <View style={[T.row, { gap: S.sm, marginTop: S.sm }]}>
              {cloth.tags.map((t) => (
                <View key={t} style={styles.tpoTag}><Text style={styles.tpoTagText}>{t}</Text></View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.infoBlock}>
          <Text style={T.caption}>착용 횟수</Text>
          <Text style={[T.h2, { marginTop: S.xs }]}>{cloth.wearCount || 0}<Text style={T.caption}> 회</Text></Text>
        </View>

        <TouchableOpacity style={[T.btnDanger, { marginTop: S.xxl }]} onPress={handleDelete}>
          <Text style={{ color: COLORS.error, fontWeight: '600', fontSize: 15 }}>삭제하기</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 360, backgroundColor: COLORS.placeholder },
  badgeRow: { flexDirection: 'row', gap: S.sm, marginBottom: S.xl },
  badge: { backgroundColor: COLORS.primary, paddingHorizontal: S.md, paddingVertical: S.xs, borderRadius: R.full },
  badgeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  badgeOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: COLORS.primary },
  badgeOutlineText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  infoBlock: { paddingVertical: S.lg, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  colorTag: { backgroundColor: COLORS.inputBg, paddingHorizontal: S.md, paddingVertical: S.xs, borderRadius: R.full },
  colorTagText: { fontSize: 13, color: COLORS.text, fontWeight: '500' },
  tpoTag: { backgroundColor: COLORS.primaryLight, paddingHorizontal: S.md, paddingVertical: S.xs, borderRadius: R.full },
  tpoTagText: { fontSize: 13, color: COLORS.primary, fontWeight: '500' },
});
