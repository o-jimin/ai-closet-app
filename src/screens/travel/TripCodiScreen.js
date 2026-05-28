import React, { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { getClothes } from '../../services/clothService';
import { generateTripCodi, generateChecklist, updateTripCodi } from '../../services/tripService';
import { COLORS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function TripCodiScreen({ route }) {
  const { user } = useAuth();
  const { trip } = route.params;
  const [dailyCodi, setDailyCodi] = useState(trip.codiSets || []);
  const [checklist, setChecklist] = useState(trip.checklist?.length > 0 ? trip.checklist : generateChecklist(trip.nights || 0));
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    try {
      setLoading(true);
      const clothes = await getClothes(user.uid);
      if (clothes.length === 0) {
        Alert.alert('옷 부족', '옷장에 옷을 먼저 등록해주세요');
        return;
      }
      const codi = await generateTripCodi(trip.destination, trip.nights || 0, clothes);
      if (codi.length === 0) {
        Alert.alert(
          '코디 추천 불가',
          '옷장에 충분한 옷이 없어 코디를 추천드릴 수 없어요.\n상의와 하의를 추가해주세요.'
        );
        return;
      }
      setDailyCodi(codi);
      await updateTripCodi(user.uid, trip.id, codi);
    } catch (e) { Alert.alert('오류', e.message); }
    finally { setLoading(false); }
  }

  return (
    <ScrollView style={T.screen} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <Text style={[T.h1, { color: '#fff' }]}>{trip.destination}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: S.xs }}>
          {trip.startDate} ~ {trip.endDate} · {trip.nights || 0}박
        </Text>
      </View>

      <View style={T.section}>
        <View style={T.rowBetween}>
          <Text style={T.sectionTitle}>일자별 코디</Text>
          <TouchableOpacity style={styles.genBtn} onPress={handleGenerate} disabled={loading}>
            <Text style={styles.genText}>{loading ? '생성 중...' : dailyCodi.length > 0 ? '다시 추천' : '코디 추천받기'}</Text>
          </TouchableOpacity>
        </View>
        {loading ? <ActivityIndicator color={COLORS.primary} style={{ paddingVertical: S.xl }} /> :
          dailyCodi.length === 0 ? (
            <View style={[T.card, T.center, { paddingVertical: 36 }]}>
              <Text style={{ fontSize: 36, marginBottom: S.sm }}>👗</Text>
              <Text style={T.caption}>코디 추천받기 버튼을 눌러주세요</Text>
            </View>
          ) : dailyCodi.map((day, i) => (
            <View key={i} style={[T.card, { marginBottom: S.sm }]}>
              <View style={T.rowBetween}>
                <Text style={[T.body, { fontWeight: '700' }]}>{day.label}</Text>
                {day.weather && <Text style={[T.small, { color: COLORS.primary }]}>{day.weather.temp}° · {day.weather.description}</Text>}
              </View>
              <View style={[T.row, { marginTop: S.md, gap: S.sm }]}>
                {['상의','하의','아우터','신발'].filter((c) => day.codi?.[c]).map((cat) => (
                  <View key={cat} style={{ flex: 1, alignItems: 'center' }}>
                    <Image source={{ uri: day.codi[cat].imageUrl }} style={{ width: 56, height: 56, borderRadius: R.sm, backgroundColor: COLORS.placeholder }} />
                    <Text style={[T.small, { marginTop: S.xs }]}>{day.codi[cat].subcategory}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))
        }
      </View>

      <View style={T.section}>
        <Text style={T.sectionTitle}>패킹 체크리스트</Text>
        {checklist.map((item, i) => (
          <TouchableOpacity key={i} style={styles.checkItem}
            onPress={() => setChecklist((p) => p.map((x, j) => j === i ? { ...x, checked: !x.checked } : x))}>
            <View style={[styles.checkBox, item.checked && styles.checkBoxDone]}>
              {item.checked && <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>✓</Text>}
            </View>
            <Text style={[T.body, item.checked && { color: COLORS.textTertiary, textDecorationLine: 'line-through' }]}>{item.item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.secondary, padding: S.xxl, paddingTop: S.xl },
  genBtn: { backgroundColor: COLORS.primary, paddingHorizontal: S.lg, paddingVertical: S.sm, borderRadius: R.sm },
  genText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  checkItem: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.md },
  checkBox: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxDone: { backgroundColor: COLORS.success, borderColor: COLORS.success },
});
