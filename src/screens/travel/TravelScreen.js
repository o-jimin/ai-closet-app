import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getTrips, deleteTrip } from '../../services/tripService';
import { COLORS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

LocaleConfig.locales['kr'] = {
  monthNames: ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'],
  monthNamesShort: ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'],
  dayNames: ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'],
  dayNamesShort: ['일','월','화','수','목','금','토'],
};
LocaleConfig.defaultLocale = 'kr';

export default function TravelScreen({ navigation }) {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => { loadTrips(); }, []));

  async function loadTrips() {
    try { setLoading(true); setTrips(await getTrips(user.uid)); }
    catch (e) { console.log(e.message); }
    finally { setLoading(false); }
  }

  function getMarkedDates() {
    const marks = {};
    trips.forEach((trip) => {
      if (!trip.startDate) return;
      const s = new Date(trip.startDate);
      const e = trip.endDate ? new Date(trip.endDate) : s;
      for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
        const k = d.toISOString().split('T')[0];
        marks[k] = { color: COLORS.primary, textColor: '#fff', startingDay: k === trip.startDate, endingDay: k === (trip.endDate || trip.startDate) };
      }
    });
    return marks;
  }

  return (
    <View style={T.screen}>
      <View style={styles.calendarWrap}>
        <Calendar markingType="period" markedDates={getMarkedDates()}
          theme={{ todayTextColor: COLORS.primary, arrowColor: COLORS.primary, textDayFontWeight: '500', textMonthFontWeight: '700', textMonthFontSize: 16 }}
        />
      </View>
      <View style={T.section}>
        <Text style={T.sectionTitle}>내 여행</Text>
        {loading ? <ActivityIndicator color={COLORS.primary} /> : trips.length === 0 ? (
          <View style={[T.card, T.center, { paddingVertical: 36 }]}>
            <Text style={{ fontSize: 36, marginBottom: S.sm }}>✈️</Text>
            <Text style={[T.body, { fontWeight: '600' }]}>등록된 여행이 없어요</Text>
            <Text style={[T.caption, { marginTop: S.xs }]}>+ 버튼으로 여행을 추가해보세요</Text>
          </View>
        ) : (
          <FlatList data={trips} keyExtractor={(i) => i.id} scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity style={[T.card, { marginBottom: S.sm }]}
                onPress={() => navigation.navigate('TripCodi', { trip: item })}
                onLongPress={() => Alert.alert('삭제', '이 여행을 삭제하시겠습니까?', [{ text: '취소' }, { text: '삭제', style: 'destructive', onPress: () => { deleteTrip(user.uid, item.id); loadTrips(); } }])}
              >
                <View style={T.rowBetween}>
                  <View>
                    <Text style={[T.body, { fontWeight: '700' }]}>{item.destination}</Text>
                    <Text style={[T.small, { marginTop: S.xs }]}>{item.startDate} ~ {item.endDate || item.startDate}</Text>
                  </View>
                  <View style={styles.nightsBadge}><Text style={styles.nightsText}>{item.nights || 0}박</Text></View>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
      <TouchableOpacity style={T.fab} onPress={() => navigation.navigate('AddTrip')} activeOpacity={0.8}>
        <Text style={T.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  calendarWrap: { backgroundColor: COLORS.surface, paddingBottom: S.sm, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  nightsBadge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: S.md, paddingVertical: S.xs, borderRadius: R.full },
  nightsText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
});
