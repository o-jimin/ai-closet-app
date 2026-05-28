import { StyleSheet } from 'react-native';
import { COLORS } from './constants';

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };
export const R = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 };

export const SHADOW = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },
  lg: { shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
};

export const T = StyleSheet.create({
  // Cards - closet-app style
  card: { backgroundColor: COLORS.card, borderRadius: R.lg, padding: S.lg, ...SHADOW.sm },
  cardMd: { backgroundColor: COLORS.card, borderRadius: R.lg, padding: S.xl, ...SHADOW.md },

  // Buttons
  btnPrimary: { backgroundColor: COLORS.primary, borderRadius: R.md, paddingVertical: S.lg, alignItems: 'center', ...SHADOW.sm },
  btnPrimaryLabel: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnOutline: { borderRadius: R.md, paddingVertical: 14, alignItems: 'center', backgroundColor: COLORS.inputBg },
  btnDanger: { borderRadius: R.md, paddingVertical: 14, alignItems: 'center', backgroundColor: COLORS.inputBg },

  // Inputs
  input: {
    borderWidth: 0, borderRadius: R.md,
    paddingHorizontal: S.lg, paddingVertical: 14,
    fontSize: 16, color: COLORS.text, backgroundColor: COLORS.inputBg,
  },

  // Chips - pill style
  chip: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: R.xl, backgroundColor: COLORS.inputBg,
  },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: 13, color: '#555', fontWeight: '500' },
  chipTextActive: { color: '#fff', fontWeight: '600' },

  // Typography - closet-app style
  h1: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  h2: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  h3: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  body: { fontSize: 15, color: '#333', lineHeight: 22 },
  caption: { fontSize: 14, color: COLORS.textSecondary },
  small: { fontSize: 12, color: COLORS.textTertiary },

  // Layout
  screen: { flex: 1, backgroundColor: COLORS.background },
  screenWhite: { flex: 1, backgroundColor: '#fff' },
  center: { justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  // Header - closet-app style (no colored header)
  header: { paddingHorizontal: S.xl, paddingTop: S.lg, paddingBottom: S.md },

  // FAB - closet-app style
  fab: {
    position: 'absolute', right: S.xl, bottom: 28,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    ...SHADOW.lg,
  },
  fabIcon: { fontSize: 24 },

  // Empty state
  emptyState: { justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },

  // Avatar
  avatarSm: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.inputBg, justifyContent: 'center', alignItems: 'center' },
  avatarMd: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.inputBg, justifyContent: 'center', alignItems: 'center' },
  avatarLg: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.inputBg, justifyContent: 'center', alignItems: 'center' },

  // Divider
  divider: { height: 1, backgroundColor: COLORS.divider },
  dividerThick: { height: 8, backgroundColor: COLORS.inputBg },

  // Section
  section: { paddingHorizontal: S.xl, paddingTop: S.xl },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: S.md },
});
