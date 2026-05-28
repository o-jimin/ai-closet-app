import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { logout } from '../../services/authService';
import { getClothes } from '../../services/clothService';
import { COLORS, CATEGORY_LIST } from '../../utils/constants';
import { T, S } from '../../utils/theme';

export default function MyPageScreen({ navigation }) {
  const insets = useSafeAreaInsets();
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

  const menuItems = [
    { icon: '✏️', label: '프로필 수정', onPress: () => navigation.navigate('EditProfile') },
    { icon: '⚙️', label: '앱 설정', onPress: () => navigation.navigate('Settings') },
  ];

  return (
    <ScrollView style={[T.screen, { paddingTop: insets.top }]}>
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji}>👤</Text>
        </View>
        <Text style={styles.userName}>{user?.displayName || '로그인이 필요합니다'}</Text>
        <Text style={styles.userSub}>{user?.email || '둘러보기 중'}</Text>
      </View>

      {/* 통계 */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{stats.total}</Text>
          <Text style={T.small}>전체</Text>
        </View>
        {CATEGORY_LIST.filter(c => c !== '전체').map(cat => (
          <View key={cat} style={styles.statItem}>
            <Text style={styles.statNum}>{stats.categories[cat] || 0}</Text>
            <Text style={T.small}>{cat}</Text>
          </View>
        ))}
      </View>

      {/* 메뉴 */}
      <View style={styles.menuSection}>
        {menuItems.map((item) => (
          <TouchableOpacity key={item.label} style={styles.menuItem} onPress={item.onPress}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => Alert.alert('로그아웃', '정말 로그아웃 하시겠습니까?', [
          { text: '취소' },
          { text: '로그아웃', style: 'destructive', onPress: () => logout() },
        ])}
      >
        <Text style={styles.logoutText}>로그아웃</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  profileSection: {
    alignItems: 'center', paddingVertical: 24,
    borderBottomWidth: 1, borderBottomColor: COLORS.divider, marginHorizontal: 20,
  },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#f5f5f5', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarEmoji: { fontSize: 36 },
  userName: { fontSize: 18, fontWeight: '600', color: COLORS.text },
  userSub: { fontSize: 13, color: COLORS.textTertiary, marginTop: 4 },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingVertical: 20, marginHorizontal: 20,
    borderBottomWidth: 1, borderBottomColor: COLORS.divider,
  },
  statItem: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  menuSection: { paddingHorizontal: 20, paddingTop: 12 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  menuIcon: { fontSize: 20, marginRight: 16 },
  menuLabel: { flex: 1, fontSize: 16, color: '#333' },
  menuArrow: { fontSize: 20, color: '#ccc' },
  logoutButton: { marginHorizontal: 20, marginTop: 24, paddingVertical: 14, alignItems: 'center', borderRadius: 12, backgroundColor: '#f5f5f5' },
  logoutText: { fontSize: 15, color: '#999' },
});
