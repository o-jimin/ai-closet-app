import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getCurrentWeather } from '../../services/weatherService';
import { getClothes } from '../../services/clothService';
import { recommendCodi } from '../../utils/codiEngine';
import { COLORS, TPO_TAGS, WEATHER_EMOJIS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { user } = useAuth();
  const [weather, setWeather] = useState(null);
  const [codiSets, setCodiSets] = useState([]);
  const [clothCount, setClothCount] = useState(0);
  const [selectedTpo, setSelectedTpo] = useState('캐주얼');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { loadData(); }, [selectedTpo]));

  async function loadData() {
    try {
      if (!refreshing) setLoading(true);
      let weatherData = null, clothes = [];
      try { weatherData = await getCurrentWeather(); } catch (e) { console.log('날씨 실패:', e.message); }
      try { clothes = await getClothes(user.uid); } catch (e) { console.log('옷 목록 실패:', e.message); }
      setWeather(weatherData);
      setClothCount(clothes.length);
      if (weatherData && clothes.length > 0) {
        setCodiSets(recommendCodi(clothes, weatherData, selectedTpo));
      } else { setCodiSets([]); }
    } catch (e) { console.log('홈 로드 실패:', e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }

  if (loading) {
    return <View style={[T.screen, T.center, { paddingTop: insets.top }]}><ActivityIndicator size="small" color={COLORS.primary} /></View>;
  }

  const weatherEmoji = weather ? (WEATHER_EMOJIS[weather.icon] || '🌤️') : '🌤️';

  return (
    <ScrollView style={[T.screen, { paddingTop: insets.top }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
    >
      {/* 헤더 */}
      <View style={T.header}>
        <Text style={T.h1}>내 옷장</Text>
        <Text style={[T.caption, { marginTop: 4 }]}>오늘의 코디를 추천해드릴게요</Text>
      </View>

      {/* 날씨 배너 */}
      {weather && (
        <View style={styles.weatherBanner}>
          <View style={styles.weatherTop}>
            <View style={[T.row, { gap: 10 }]}>
              <Text style={styles.weatherEmoji}>{weatherEmoji}</Text>
              <View>
                <Text style={styles.weatherTemp}>{weather.temp}°</Text>
                <Text style={styles.weatherDesc}>{weather.description}</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.weatherCity}>{weather.city}</Text>
              <Text style={styles.weatherSub}>체감 {weather.feelsLike}° | 습도 {weather.humidity}%</Text>
            </View>
          </View>

          {codiSets.length > 0 && (
            <View style={styles.codiInline}>
              <View style={[T.row, { gap: 8, marginBottom: 10 }]}>
                <Text style={{ fontSize: 20 }}>👔</Text>
                <Text style={styles.codiInlineTitle}>추천 코디</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {['상의','하의','아우터','신발'].filter(c => codiSets[0][c]).map(cat => (
                  <View key={cat} style={styles.codiInlineTag}>
                    <Text style={styles.codiInlineTagText}>{codiSets[0][cat].subcategory}</Text>
                  </View>
                ))}
              </ScrollView>
              <Text style={styles.codiTip}>💡 {codiSets[0].reason}</Text>
            </View>
          )}
        </View>
      )}

      {/* 옷 등록 버튼 */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('Closet', { screen: 'AddCloth' })}
        activeOpacity={0.7}
      >
        <Text style={styles.addIcon}>📷</Text>
        <Text style={styles.addText}>옷 사진 등록하기</Text>
      </TouchableOpacity>

      {/* 빠른 메뉴 */}
      <View style={styles.quickMenu}>
        <QuickCard emoji="👗" label="옷장" sub={`${clothCount}벌`} onPress={() => navigation.navigate('Closet')} />
        <QuickCard emoji="✈️" label="여행" sub="코디 준비" onPress={() => navigation.navigate('Travel')} />
        <QuickCard emoji="💬" label="소통" sub="피드 보기" onPress={() => navigation.navigate('Community')} />
      </View>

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

      {/* 코디 카드 목록 */}
      <View style={T.section}>
        <Text style={T.sectionTitle}>코디 세트</Text>
        {codiSets.length === 0 ? (
          <View style={styles.emptyCodiCard}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>👔</Text>
            <Text style={styles.emptyTitle}>
              {clothCount === 0 ? '아직 등록된 옷이 없어요' : '충분한 옷이 없어 추천이 어려워요'}
            </Text>
            <Text style={styles.emptySub}>
              {clothCount === 0 ? '위 버튼을 눌러 옷을 등록해보세요' : '상의, 하의를 추가해주세요'}
            </Text>
            {clothCount === 0 && (
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('Closet', { screen: 'AddCloth' })}
              >
                <Text style={styles.emptyBtnText}>옷 등록하러 가기</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          codiSets.map((set, i) => (
            <View key={i} style={[T.card, { marginBottom: S.md }]}>
              <View style={T.rowBetween}>
                <Text style={[T.body, { fontWeight: '700' }]}>코디 {i + 1}</Text>
                <Text style={[T.small, { color: COLORS.primary }]}>{set.reason}</Text>
              </View>
              <View style={[T.row, { marginTop: S.md, gap: S.md }]}>
                {['상의','하의','아우터','신발'].filter(c => set[c]).map(cat => (
                  <View key={cat} style={{ flex: 1, alignItems: 'center' }}>
                    <Image source={{ uri: set[cat].imageUrl }} style={styles.codiImage} />
                    <Text style={[T.small, { marginTop: 4 }]}>{set[cat].subcategory}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))
        )}
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function QuickCard({ emoji, label, sub, onPress }) {
  return (
    <TouchableOpacity style={styles.quickCard} onPress={onPress} activeOpacity={0.7}>
      <Text style={{ fontSize: 28 }}>{emoji}</Text>
      <Text style={styles.quickLabel}>{label}</Text>
      <Text style={styles.quickSub}>{sub}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  weatherBanner: {
    marginHorizontal: 20, borderRadius: 16, padding: 16, marginBottom: 16,
    backgroundColor: '#f8fafc', ...SHADOW.sm,
  },
  weatherTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  weatherEmoji: { fontSize: 40 },
  weatherTemp: { fontSize: 32, fontWeight: '700', color: '#1a1a1a', lineHeight: 36 },
  weatherDesc: { fontSize: 14, color: '#666', marginTop: 2 },
  weatherCity: { fontSize: 14, fontWeight: '600', color: '#333' },
  weatherSub: { fontSize: 12, color: '#999', marginTop: 2 },
  codiInline: { borderRadius: 12, padding: 14, backgroundColor: COLORS.primaryLight },
  codiInlineTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  codiInlineTag: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: COLORS.primary + '30', marginRight: 8 },
  codiInlineTagText: { fontSize: 13, fontWeight: '600', color: COLORS.primaryDark },
  codiTip: { fontSize: 13, color: '#666', marginTop: 10 },

  // 옷 등록 버튼
  addButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#f5f5f5', marginHorizontal: 20, borderRadius: 16,
    paddingVertical: 20, gap: 8,
    borderWidth: 2, borderColor: '#e0e0e0', borderStyle: 'dashed',
  },
  addIcon: { fontSize: 24 },
  addText: { fontSize: 16, fontWeight: '600', color: '#555' },

  // 빠른 메뉴
  quickMenu: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginTop: 16 },
  quickCard: {
    flex: 1, alignItems: 'center', paddingVertical: 16,
    backgroundColor: '#f8fafc', borderRadius: 16, ...SHADOW.sm,
  },
  quickLabel: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginTop: 6 },
  quickSub: { fontSize: 11, color: '#aaa', marginTop: 2 },

  // 빈 코디
  emptyCodiCard: {
    alignItems: 'center', paddingVertical: 40,
    backgroundColor: '#f8fafc', borderRadius: 16, ...SHADOW.sm,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#aaa' },
  emptySub: { fontSize: 13, color: '#ccc', marginTop: 6 },
  emptyBtn: {
    marginTop: 16, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: COLORS.primary, borderRadius: 12,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  codiImage: { width: 68, height: 68, borderRadius: 12, backgroundColor: '#f5f5f5' },
});
