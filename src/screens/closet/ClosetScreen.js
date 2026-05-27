import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getClothes } from '../../services/clothService';
import { COLORS, CATEGORY_LIST } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_PAD = 20;
const GAP = 10;
const COLS = 3;
const ITEM_W = (SCREEN_WIDTH - GRID_PAD * 2 - GAP * (COLS - 1)) / COLS;

export default function ClosetScreen({ navigation }) {
  const { user } = useAuth();
  const [clothes, setClothes] = useState([]);
  const [category, setCategory] = useState('전체');
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => { loadClothes(); }, [category]));

  async function loadClothes() {
    try {
      setLoading(true);
      setClothes(await getClothes(user.uid, category));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  return (
    <View style={T.screen}>
      {/* 필터 */}
      <View style={styles.filterBar}>
        <FlatList
          horizontal showsHorizontalScrollIndicator={false}
          data={CATEGORY_LIST}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: S.xl }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[T.chip, category === item && T.chipActive, { marginRight: S.sm }]}
              onPress={() => setCategory(item)}
            >
              <Text style={[T.chipText, category === item && T.chipTextActive]}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={[T.screen, T.center]}><ActivityIndicator size="large" color={COLORS.primary} /></View>
      ) : clothes.length === 0 ? (
        <View style={T.emptyState}>
          <Text style={{ fontSize: 48, marginBottom: S.lg }}>🧥</Text>
          <Text style={[T.body, { fontWeight: '600' }]}>아직 등록된 옷이 없어요</Text>
          <Text style={[T.caption, { marginTop: S.xs }]}>+ 버튼을 눌러 옷을 추가해보세요</Text>
        </View>
      ) : (
        <FlatList
          data={clothes}
          keyExtractor={(item) => item.id}
          numColumns={COLS}
          columnWrapperStyle={{ gap: GAP, paddingHorizontal: GRID_PAD }}
          contentContainerStyle={{ paddingTop: S.md, paddingBottom: 80, gap: GAP }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.clothItem}
              onPress={() => navigation.navigate('ClothDetail', { cloth: item })}
              activeOpacity={0.7}
            >
              <Image source={{ uri: item.imageUrl }} style={styles.clothImage} />
              <Text style={styles.clothLabel} numberOfLines={1}>{item.subcategory}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity style={T.fab} onPress={() => navigation.navigate('AddCloth')} activeOpacity={0.8}>
        <Text style={T.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  filterBar: { backgroundColor: COLORS.surface, paddingVertical: S.md, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  clothItem: { width: ITEM_W, alignItems: 'center' },
  clothImage: { width: ITEM_W, height: ITEM_W, borderRadius: R.md, backgroundColor: COLORS.placeholder },
  clothLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: S.xs, fontWeight: '500' },
});
