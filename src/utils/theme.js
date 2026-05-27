import { StyleSheet } from 'react-native';
import { COLORS } from './constants';

// Spacing scale
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };

// Border radius
export const R = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 };

// Shadows
export const SHADOW = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
};

// Common styles
export const T = StyleSheet.create({
  // Cards
  card: {
    backgroundColor: COLORS.card,
    borderRadius: R.lg,
    padding: S.lg,
    ...SHADOW.sm,
  },
  cardMd: {
    backgroundColor: COLORS.card,
    borderRadius: R.lg,
    padding: S.xl,
    ...SHADOW.md,
  },

  // Buttons
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: R.md,
    paddingVertical: S.lg,
    alignItems: 'center',
    ...SHADOW.sm,
  },
  btnPrimaryLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: R.md,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  btnDanger: {
    borderWidth: 1.5,
    borderColor: COLORS.error,
    borderRadius: R.md,
    paddingVertical: 14,
    alignItems: 'center',
  },

  // Inputs
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: R.md,
    paddingHorizontal: S.lg,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.inputBg,
  },
  inputFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },

  // Chips
  chip: {
    paddingHorizontal: S.lg,
    paddingVertical: S.sm,
    borderRadius: R.full,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },

  // Typography
  h1: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700', color: COLORS.text, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  body: { fontSize: 15, color: COLORS.text, lineHeight: 22 },
  caption: { fontSize: 13, color: COLORS.textSecondary },
  small: { fontSize: 12, color: COLORS.textTertiary },

  // Layout
  screen: { flex: 1, backgroundColor: COLORS.background },
  screenWhite: { flex: 1, backgroundColor: COLORS.surface },
  center: { justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW.lg,
  },
  fabText: { color: '#fff', fontSize: 26, fontWeight: '300' },

  // Empty state
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },

  // Avatar
  avatarSm: { width: 36, height: 36, borderRadius: 18 },
  avatarMd: { width: 48, height: 48, borderRadius: 24 },
  avatarLg: { width: 80, height: 80, borderRadius: 40 },
  avatarPlaceholder: { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },

  // Divider
  divider: { height: 1, backgroundColor: COLORS.divider },
  dividerThick: { height: 8, backgroundColor: COLORS.background },

  // Section
  section: { paddingHorizontal: S.xl, paddingTop: S.xl },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: S.md },
});
