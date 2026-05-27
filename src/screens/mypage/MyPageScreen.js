import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../services/authService';
import { getClothes } from '../../services/clothService';
import { COLORS, CATEGORY_LIST } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function MyPageScreen({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, categories: {} });

  useFocusEffect(useCallback(() => { loadStats(); }, []));

  async function loadStats() {
    try {
      const clothes = await getClothes(user.uid);
      const categories = {};
      clothes.forEach((c) => { categories[c.category] = (categories[c.category] || 0) + 1; });
      setStats({ total: clothes.length, categories });
    } catch (e) { console.log(e.message); }
  }

  async function handleLogout() {
    Alert.alert('로그아웃', '정말 로그아웃 하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { text: '로그아웃', style: 'destructive', onPress: () => logout().catch((e) => Alert.alert('오류', e.message)) },
    ]);
  }

  return (
    <ScrollView style={T.screen}>
      {/* 프로필 카드 */}
      <View style={styles.profileCard}>
        {user?.photoURL ? <Image source={{ uri: user.photoURL }} style={T.avatarLg} /> : (
          <View style={[T.avatarLg, T.avatarPlaceholder]}>
            <Text style={{ color: '#fff', fontSize: 32, fontWeight: 'bold' }}>{(user?.displayName || '?')[0]}</Text>
          </View>
        )}
        <Text style={[T.h2, { marginTop: S.lg }]}>{user?.displayName || '익명 사용자'}</Text>
        <Text style={[T.caption, { marginTop: S.xs }]}>{user?.email || '둘러보기 중'}</Text>
      </View>

      {/* 옷장 통계 */}
      <View style={[T.section, { paddingTop: S.sm }]}>
        <Text style={T.sectionTitle}>옷장 통계</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={T.small}>전체</Text>
          </View>
          {CATEGORY_LIST.filter((c) => c !== '전체').map((cat) => (
            <View key={cat} style={styles.statItem}>
              <Text style={styles.statNum}>{stats.categories[cat] || 0}</Text>
              <Text style={T.small}>{cat}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 메뉴 */}
      <View style={styles.menuCard}>
        <MenuItem label="프로필 수정" icon="✏️" onPress={() => navigation.navigate('EditProfile')} />
        <View style={T.divider} />
        <MenuItem label="앱 설정" icon="⚙️" onPress={() => navigation.navigate('Settings')} />
      </View>

      <TouchableOpacity style={[T.btnDanger, { marginHorizontal: S.xl, marginVertical: S.xl }]} onPress={handleLogout}>
        <Text style={{ color: COLORS.error, fontWeight: '600', fontSize: 15 }}>로그아웃</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function MenuItem({ label, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.6}>
      <Text style={{ fontSize: 18 }}>{icon}</Text>
      <Text style={[T.body, { flex: 1, marginLeft: S.md }]}>{label}</Text>
      <Text style={{ color: COLORS.textTertiary }}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: 'center', paddingVertical: S.xxxl,
    backgroundColor: COLORS.surface, marginBottom: S.sm,
  },
  statsGrid: {
    flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: R.lg,
    padding: S.lg, ...SHADOW.sm,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  menuCard: {
    backgroundColor: COLORS.surface, borderRadius: R.lg,
    marginHorizontal: S.xl, marginTop: S.xl, ...SHADOW.sm, overflow: 'hidden',
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: S.xl, paddingVertical: S.lg },
});
