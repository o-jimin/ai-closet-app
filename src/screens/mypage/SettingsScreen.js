import React, { useState } from 'react';
import { View, Text, Switch, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { deleteUser } from 'firebase/auth';
import { auth } from '../../../firebase.config';
import { COLORS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function SettingsScreen() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  async function handleDeleteAccount() {
    Alert.alert('회원 탈퇴', '모든 데이터가 삭제됩니다. 정말 탈퇴하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { text: '탈퇴', style: 'destructive', onPress: () => deleteUser(auth.currentUser).catch(() => Alert.alert('오류', '다시 로그인 후 시도해주세요')) },
    ]);
  }

  return (
    <View style={T.screen}>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>알림</Text>
        <SettingRow label="푸시 알림" value={pushEnabled} onToggle={setPushEnabled} />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>위치</Text>
        <SettingRow label="위치 정보 (날씨 자동 감지)" value={locationEnabled} onToggle={setLocationEnabled} />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>앱 정보</Text>
        <View style={[T.rowBetween, { paddingVertical: S.md }]}>
          <Text style={T.body}>버전</Text>
          <Text style={T.caption}>1.0.0</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
        <Text style={{ color: COLORS.textTertiary, fontSize: 14 }}>회원 탈퇴</Text>
      </TouchableOpacity>
    </View>
  );
}

function SettingRow({ label, value, onToggle }) {
  return (
    <View style={[T.rowBetween, { paddingVertical: S.sm }]}>
      <Text style={T.body}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} trackColor={{ true: COLORS.primary }} thumbColor="#fff" />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: COLORS.surface, padding: S.xl, marginBottom: S.sm },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textTertiary, marginBottom: S.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  deleteBtn: { alignItems: 'center', marginTop: S.xxl, paddingVertical: S.lg },
});
