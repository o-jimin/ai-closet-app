import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { getClothes } from '../../services/clothService';
import { generateTripCodi, generateChecklist, updateTripCodi, deleteTrip } from '../../services/tripService';
import { getForecastByCity, getWeatherByCity, getCurrentWeather } from '../../services/weatherService';
import { COLORS, WEATHER_EMOJIS } from '../../utils/constants';
import { T, S, R } from '../../utils/theme';

export default function TripCodiScreen({ route, navigation }) {
  const { user } = useAuth();
  const { trip } = route.params;
  const [dailyCodi, setDailyCodi] = useState(trip.codiSets || []);
  const [checklist, setChecklist] = useState(trip.checklist?.length > 0 ? trip.checklist : generateChecklist(trip.nights || 0));
  const [dailyWeather, setDailyWeather] = useState([]);
  const [weatherCity, setWeatherCity] = useState('');
  const [weatherFallback, setWeatherFallback] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadWeather(); }, []);

  async function loadWeather() {
    // 1차: 여행지 5일 예보 시도
    try {
      const { forecasts, city } = await getForecastByCity(trip.destination, trip.startDate, trip.nights || 0);
      if (forecasts.length > 0) {
        setDailyWeather(forecasts);
        setWeatherCity(city);
        setWeatherFallback(false);
        return;
      }
    } catch (e) {
      console.log('[TRIP] 여행지 예보 실패:', e.message);
    }

    // 2차: 여행지 현재 날씨 시도
    try {
      const data = await getWeatherByCity(trip.destination);
      setDailyWeather([{ date: trip.startDate, temp: data.temp, description: data.description, icon: data.icon }]);
      setWeatherCity(data.city);
      setWeatherFallback(false);
      return;
    } catch (e) {
      console.log('[TRIP] 여행지 현재 날씨도 실패:', e.message);
    }

    // 3차: 현재 위치 날씨로 대체
    try {
      const fallback = await getCurrentWeather();
      setDailyWeather([{ date: trip.startDate, temp: fallback.temp, description: fallback.description, icon: fallback.icon }]);
      setWeatherCity(fallback.city);
      setWeatherFallback(true);
    } catch (e) {
      console.log('[TRIP] 현재 위치 날씨도 실패:', e.message);
    }
  }

  function getWeatherForDay(index) {
    if (dailyWeather.length === 0) return null;
    return dailyWeather[index] || dailyWeather[dailyWeather.length - 1];
  }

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
        Alert.alert('코디 추천 불가', '옷장에 충분한 옷이 없어 코디를 추천드릴 수 없어요.\n상의와 하의를 추가해주세요.');
        return;
      }
      // 예보 데이터가 있으면 코디에 날씨 덮어쓰기
      const codiWithWeather = codi.map((day, i) => {
        const w = getWeatherForDay(i);
        return w ? { ...day, weather: { temp: w.temp, description: w.description } } : day;
      });
      setDailyCodi(codiWithWeather);
      await updateTripCodi(user.uid, trip.id, codiWithWeather);
    } catch (e) { Alert.alert('오류', e.message); }
    finally { setLoading(false); }
  }

  function handleDelete() {
    Alert.alert('여행 삭제', '이 여행을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제', style: 'destructive',
        onPress: async () => {
          try { await deleteTrip(user.uid, trip.id); navigation.goBack(); }
          catch (e) { Alert.alert('오류', e.message); }
        },
      },
    ]);
  }

  const headerWeather = dailyWeather[0];
  const headerEmoji = headerWeather?.icon ? (WEATHER_EMOJIS[headerWeather.icon] || '🌤️') : null;

  return (
    <ScrollView style={T.screen} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={[T.h1, { color: '#fff' }]}>{trip.destination}</Text>
        <Text style={styles.headerSub}>
          {trip.startDate} ~ {trip.endDate} · {trip.nights || 0}박
        </Text>
      </View>

      {/* 여행지 날씨 */}
      {headerWeather && (
        <View style={styles.weatherCard}>
          <View style={[T.row, { gap: 10 }]}>
            <Text style={{ fontSize: 32 }}>{headerEmoji}</Text>
            <View>
              <Text style={styles.weatherTemp}>{headerWeather.temp}°</Text>
              <Text style={styles.weatherDesc}>{headerWeather.description}</Text>
            </View>
          </View>
          <Text style={styles.weatherNote}>
            {weatherFallback
              ? `⚠️ ${trip.destination} 날씨를 찾지 못해 ${weatherCity} 기준으로 보여드려요`
              : dailyWeather.length > 1
              ? `📅 ${weatherCity} ${dailyWeather.length}일간 예보`
              : `${weatherCity} 현재 날씨`}
          </Text>

          {/* 일별 예보 미니 */}
          {dailyWeather.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: S.md }}>
              {dailyWeather.map((w, i) => (
                <View key={i} style={styles.forecastItem}>
                  <Text style={styles.forecastDay}>{i === 0 ? 'D-day' : `+${i}`}</Text>
                  <Text style={{ fontSize: 20 }}>{WEATHER_EMOJIS[w.icon] || '🌤️'}</Text>
                  <Text style={styles.forecastTemp}>{w.temp}°</Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {/* 일자별 코디 */}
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
                {day.weather && (
                  <View style={[T.row, { gap: 4 }]}>
                    <Text style={{ fontSize: 14 }}>{WEATHER_EMOJIS[getWeatherForDay(i)?.icon] || ''}</Text>
                    <Text style={[T.small, { color: COLORS.primary }]}>{day.weather.temp}° · {day.weather.description}</Text>
                  </View>
                )}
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

      {/* 패킹 체크리스트 */}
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

      {/* 여행 삭제 */}
      <View style={{ paddingHorizontal: S.xl, marginTop: S.xl }}>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteText}>🗑️ 이 여행 삭제하기</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.secondary, padding: S.xxl, paddingTop: S.xl },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: S.xs },
  weatherCard: {
    marginHorizontal: S.xl, marginTop: S.lg, padding: S.lg,
    backgroundColor: '#f8fafc', borderRadius: R.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  weatherTemp: { fontSize: 28, fontWeight: '700', color: '#1a1a1a' },
  weatherDesc: { fontSize: 14, color: '#666', marginTop: 2 },
  weatherNote: { fontSize: 12, color: '#aaa', marginTop: S.sm },
  forecastItem: { alignItems: 'center', marginRight: 16, minWidth: 48 },
  forecastDay: { fontSize: 11, color: '#aaa', fontWeight: '600', marginBottom: 4 },
  forecastTemp: { fontSize: 13, fontWeight: '700', color: '#1a1a1a', marginTop: 2 },
  genBtn: { backgroundColor: COLORS.primary, paddingHorizontal: S.lg, paddingVertical: S.sm, borderRadius: R.sm },
  genText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  checkItem: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.md },
  checkBox: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxDone: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  deleteBtn: { paddingVertical: 14, alignItems: 'center', borderRadius: R.md, backgroundColor: '#f5f5f5' },
  deleteText: { fontSize: 15, color: COLORS.error },
});
