import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getCurrentWeather } from '../../services/weatherService';
import { getClothes } from '../../services/clothService';
import { recommendCodi } from '../../utils/codiEngine';
import { COLORS, TPO_TAGS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function HomeScreen() {
  const { user } = useAuth();
  const [weather, setWeather] = useState(null);
  const [codiSets, setCodiSets] = useState([]);
  const [selectedTpo, setSelectedTpo] = useState('캐주얼');
  const [clothCount, setClothCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { loadData(); }, [selectedTpo]));

  async function loadData() {
    try {
      if (!refreshing) setLoading(true);
      let weatherData = null;
      let clothes = [];
      try { weatherData = await getCurrentWeather(); } catch (e) { console.log('날씨 실패:', e.message); }
      try { clothes = await getClothes(user.uid); } catch (e) { console.log('옷 목록 실패:', e.message); }
      setWeather(weatherData);
      setClothCount(clothes.length);
      if (weatherData && clothes.length > 0) {
        setCodiSets(recommendCodi(clothes, weatherData, selectedTpo));
      } else {
        setCodiSets([]);
      }
    } catch (error) {
      console.log('홈 로드 실패:', error.message);
    } finally { setLoading(false); setRefreshing(false); }
  }

  if (loading) {
    return <View style={[T.screen, T.center]}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <ScrollView style={T.screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={COLORS.primary} />}
    >
      {/* 인사 */}
      <View style={styles.greeting}>
        <Text style={T.h2}>안녕하세요 👋</Text>
        <Text style={[T.caption, { marginTop: S.xs }]}>오늘도 멋진 코디를 추천해드릴게요</Text>
      </View>

      {/* 날씨 카드 */}
      {weather && (
        <View style={styles.weatherCard}>
          <View style={T.row}>
            <Image source={{ uri: weather.iconUrl }} style={styles.weatherIcon} />
            <View style={{ marginLeft: S.sm }}>
              <Text style={styles.weatherTemp}>{weather.temp}°</Text>
              <Text style={styles.weatherDesc}>{weather.description}</Text>
            </View>
            <View style={styles.weatherRight}>
              <Text style={styles.weatherCity}>{weather.city}</Text>
              <Text style={styles.weatherDetail}>
                체감 {weather.feelsLike}° · 습도 {weather.humidity}%
              </Text>
              {weather.rain > 0 && <Text style={styles.weatherRain}>🌧 {weather.rain}mm</Text>}
            </View>
          </View>
        </View>
      )}

      {/* TPO 선택 */}
      <View style={T.section}>
        <Text style={T.sectionTitle}>오늘의 상황</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Object.values(TPO_TAGS).map((tpo) => (
            <TouchableOpacity key={tpo}
              style={[T.chip, selectedTpo === tpo && T.chipActive, { marginRight: S.sm }]}
              onPress={() => setSelectedTpo(tpo)}
            >
              <Text style={[T.chipText, selectedTpo === tpo && T.chipTextActive]}>{tpo}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 코디 추천 */}
      <View style={T.section}>
        <Text style={T.sectionTitle}>추천 코디</Text>
        {codiSets.length === 0 ? (
          <View style={[T.card, T.center, { paddingVertical: 48 }]}>
            <Text style={{ fontSize: 40, marginBottom: S.md }}>👗</Text>
            <Text style={[T.body, { fontWeight: '600', textAlign: 'center' }]}>
              {clothCount === 0
                ? '옷장에 옷을 등록하면\n코디를 추천해드려요!'
                : '충분한 옷이 없어\n코디를 추천드릴 수 없어요'}
            </Text>
            <Text style={[T.caption, { marginTop: S.sm, textAlign: 'center' }]}>
              {clothCount === 0
                ? '옷장 탭에서 옷을 추가해보세요'
                : '옷장에 상의, 하의를 추가해주세요'}
            </Text>
          </View>
        ) : (
          codiSets.map((set, i) => <CodiCard key={i} set={set} index={i} />)
        )}
      </View>

      <View style={{ height: S.xxxl }} />
    </ScrollView>
  );
}

function CodiCard({ set, index }) {
  const cats = ['상의', '하의', '아우터', '신발'].filter((c) => set[c]);
  return (
    <View style={[T.card, { marginBottom: S.md }]}>
      <View style={T.rowBetween}>
        <Text style={[T.body, { fontWeight: '700' }]}>코디 {index + 1}</Text>
        <View style={styles.reasonBadge}>
          <Text style={styles.reasonText}>{set.reason}</Text>
        </View>
      </View>
      <View style={[T.row, { marginTop: S.md, gap: S.sm }]}>
        {cats.map((cat) => (
          <View key={cat} style={styles.codiItem}>
            <Image source={{ uri: set[cat].imageUrl }} style={styles.codiImage} />
            <Text style={[T.small, { marginTop: S.xs, textAlign: 'center' }]}>{set[cat].subcategory}</Text>
            <Text style={{ fontSize: 10, color: COLORS.textTertiary }}>{cat}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  greeting: { paddingHorizontal: S.xl, paddingTop: S.xl, paddingBottom: S.md },
  weatherCard: {
    marginHorizontal: S.xl, padding: S.xl, borderRadius: R.lg,
    backgroundColor: COLORS.secondary, ...SHADOW.md,
  },
  weatherIcon: { width: 52, height: 52 },
  weatherTemp: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -1 },
  weatherDesc: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  weatherRight: { marginLeft: 'auto', alignItems: 'flex-end' },
  weatherCity: { fontSize: 14, fontWeight: '600', color: '#fff' },
  weatherDetail: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  weatherRain: { fontSize: 11, color: '#93C5FD', marginTop: 2 },
  reasonBadge: {
    backgroundColor: COLORS.primaryLight, paddingHorizontal: S.md, paddingVertical: S.xs,
    borderRadius: R.full,
  },
  reasonText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  codiItem: { flex: 1, alignItems: 'center' },
  codiImage: { width: 68, height: 68, borderRadius: R.md, backgroundColor: COLORS.placeholder },
});
