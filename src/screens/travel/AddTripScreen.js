import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useAuth } from '../../context/AuthContext';
import { addTrip } from '../../services/tripService';
import { COLORS } from '../../utils/constants';
import { T, S, R } from '../../utils/theme';

export default function AddTripScreen({ navigation }) {
  const { user } = useAuth();
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [purpose, setPurpose] = useState('여행');
  const [loading, setLoading] = useState(false);

  function onDayPress(day) {
    if (!startDate || (startDate && endDate)) { setStartDate(day.dateString); setEndDate(''); }
    else { day.dateString < startDate ? setStartDate(day.dateString) : setEndDate(day.dateString); }
  }

  function getMarkedDates() {
    const m = {};
    if (!startDate) return m;
    if (!endDate) { m[startDate] = { startingDay: true, endingDay: true, color: COLORS.primary, textColor: '#fff' }; return m; }
    const s = new Date(startDate), e = new Date(endDate);
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      const k = d.toISOString().split('T')[0];
      m[k] = { color: COLORS.primary, textColor: '#fff', startingDay: k === startDate, endingDay: k === endDate };
    }
    return m;
  }

  function calcNights() { if (!startDate || !endDate) return 0; return Math.max(0, Math.round((new Date(endDate) - new Date(startDate)) / 86400000)); }

  async function handleSave() {
    if (!destination.trim()) return Alert.alert('입력 필요', '여행지를 입력해주세요');
    if (!startDate) return Alert.alert('입력 필요', '날짜를 선택해주세요');
    try {
      setLoading(true);
      await addTrip(user.uid, { destination: destination.trim(), startDate, endDate: endDate || startDate, nights: calcNights(), purpose });
      Alert.alert('등록 완료', '여행이 추가되었습니다');
      navigation.goBack();
    } catch (e) { Alert.alert('등록 실패', e.message); }
    finally { setLoading(false); }
  }

  return (
    <ScrollView style={T.screenWhite} contentContainerStyle={{ padding: S.xl, paddingBottom: 40 }}>
      <Text style={T.sectionTitle}>여행지</Text>
      <TextInput style={T.input} placeholder="도시 이름 (예: Seoul, Tokyo)" placeholderTextColor={COLORS.textTertiary}
        value={destination} onChangeText={setDestination} />

      <Text style={[T.sectionTitle, { marginTop: S.xxl }]}>날짜 선택</Text>
      <Text style={[T.caption, { marginBottom: S.sm }]}>
        {startDate && endDate ? `${startDate} ~ ${endDate} (${calcNights()}박)` : startDate ? `${startDate} (종료일 선택)` : '시작일을 선택하세요'}
      </Text>
      <Calendar markingType="period" markedDates={getMarkedDates()} onDayPress={onDayPress}
        minDate={new Date().toISOString().split('T')[0]}
        theme={{ todayTextColor: COLORS.primary, arrowColor: COLORS.primary, textDayFontWeight: '500', textMonthFontWeight: '700' }} />

      <Text style={[T.sectionTitle, { marginTop: S.xxl }]}>여행 목적</Text>
      <View style={{ flexDirection: 'row', gap: S.sm }}>
        {['여행', '출장', '워케이션', '기타'].map((p) => (
          <TouchableOpacity key={p} style={[T.chip, purpose === p && T.chipActive]} onPress={() => setPurpose(p)}>
            <Text style={[T.chipText, purpose === p && T.chipTextActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[T.btnPrimary, { marginTop: S.xxxl }, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        <Text style={T.btnPrimaryLabel}>{loading ? '등록 중...' : '여행 등록'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
