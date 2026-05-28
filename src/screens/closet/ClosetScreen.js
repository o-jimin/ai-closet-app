import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getClothes } from '../../services/clothService';
import { COLORS, CATEGORY_LIST } from '../../utils/constants';
import { T, S, R } from '../../utils/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_PAD = 20;
const GAP = 12;
const ITEM_W = (SCREEN_WIDTH - GRID_PAD * 2 - GAP) / 2;

export default function ClosetScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [clothes, setClothes] = useState([]);
  const [category, setCategory] = useState('전체');
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => { loadClothes(); }, [category]));

  async function loadClothes() {
    try { setLoading(true); setClothes(await getClothes(user.uid, category)); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  return (
    <View style={[T.screen, { paddingTop: insets.top }]}>
      <View style={T.header}>
        <Text style={T.h1}>옷장</Text>
        <Text style={[T.caption, { marginTop: 4 }]}>내 옷을 관리하세요</Text>
      </View>

      {/* 필터 */}
      <View style={styles.filterBar}>
        <FlatList horizontal showsHorizontalScrollIndicator={false} data={CATEGORY_LIST}
          keyExtractor={(i) => i} contentContainerStyle={{ paddingHorizontal: GRID_PAD }}
          renderItem={({ item }) => (
            <TouchableOpacity style={[T.chip, category === item && T.chipActive, { marginRight: S.sm }]}
              onPress={() => setCategory(item)}>
              <Text style={[T.chipText, category === item && T.chipTextActive]}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={[T.screen, T.center]}><ActivityIndicator size="small" color={COLORS.primary} /></View>
      ) : clothes.length === 0 ? (
        <View style={T.emptyState}>
          <Text style={{ fontSize: 64, marginBottom: 16 }}>👔</Text>
          <Text style={{ fontSize: 18, fontWeight: '600', color: COLORS.textTertiary }}>아직 등록된 옷이 없어요</Text>
          <Text style={[T.small, { marginTop: 8 }]}>사진을 찍어 옷을 등록해보세요</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('AddCloth')}>
            <Text style={{ fontSize: 16 }}>📷</Text>
            <Text style={styles.emptyBtnText}>옷 등록하기</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList data={clothes} keyExtractor={(i) => i.id} numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: GRID_PAD, marginBottom: GAP }}
          contentContainerStyle={{ paddingTop: S.md, paddingBottom: 80 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.clothCard} onPress={() => navigation.navigate('ClothDetail', { cloth: item })} activeOpacity={0.7}>
              <Image source={{ uri: item.imageUrl }} style={styles.clothImage} />
              <Text style={styles.clothLabel} numberOfLines={1}>{item.subcategory}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity style={[T.fab, { bottom: insets.bottom + 20 }]} onPress={() => navigation.navigate('AddCloth')} activeOpacity={0.8}>
        <Text style={T.fabIcon}>📷</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  filterBar: { paddingVertical: S.md },
  clothCard: { width: ITEM_W, borderRadius: 12, overflow: 'hidden', backgroundColor: '#f5f5f5' },
  clothImage: { width: '100%', aspectRatio: 3 / 4 },
  clothLabel: { fontSize: 13, color: '#333', fontWeight: '500', padding: 8, textAlign: 'center' },
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 20, paddingHorizontal: 24, paddingVertical: 14,
    backgroundColor: COLORS.primary, borderRadius: 12,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
