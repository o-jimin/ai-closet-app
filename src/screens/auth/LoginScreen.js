import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { login, register, loginAnonymously } from '../../services/authService';
import { COLORS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function LoginScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      return Alert.alert('입력 오류', '이메일과 비밀번호를 입력해주세요');
    }
    if (isRegister && !displayName.trim()) {
      return Alert.alert('입력 오류', '닉네임을 입력해주세요');
    }
    if (password.length < 6) {
      return Alert.alert('입력 오류', '비밀번호는 6자 이상이어야 합니다');
    }
    try {
      setLoading(true);
      if (isRegister) {
        await register(email.trim(), password, displayName.trim());
      } else {
        await login(email.trim(), password);
      }
    } catch (error) {
      Alert.alert('오류', getErrorMessage(error.code));
    } finally {
      setLoading(false);
    }
  }

  async function handleAnonymous() {
    try {
      setLoading(true);
      await loginAnonymously();
    } catch (error) {
      Alert.alert('오류', error.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <View style={[T.screenWhite, T.center]}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.logoArea}>
        <View style={styles.logoIcon}>
          <Text style={styles.logoEmoji}>👔</Text>
        </View>
        <Text style={T.h1}>AI 옷장</Text>
        <Text style={[T.caption, { marginTop: S.sm }]}>나만의 스타일을 찾아보세요</Text>
      </View>

      <View style={styles.formArea}>
        {isRegister && (
          <TextInput style={T.input} placeholder="닉네임" placeholderTextColor={COLORS.textTertiary}
            value={displayName} onChangeText={setDisplayName} autoCapitalize="none" />
        )}
        <TextInput style={T.input} placeholder="이메일" placeholderTextColor={COLORS.textTertiary}
          value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={T.input} placeholder="비밀번호 (6자 이상)" placeholderTextColor={COLORS.textTertiary}
          value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity style={T.btnPrimary} onPress={handleSubmit}>
          <Text style={T.btnPrimaryLabel}>{isRegister ? '회원가입' : '로그인'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toggleBtn} onPress={() => setIsRegister(!isRegister)}>
          <Text style={styles.toggleText}>
            {isRegister ? '이미 계정이 있으신가요? ' : '계정이 없으신가요? '}
            <Text style={styles.toggleHighlight}>{isRegister ? '로그인' : '회원가입'}</Text>
          </Text>
        </TouchableOpacity>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>또는</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={T.btnOutline} onPress={handleAnonymous}>
          <Text style={styles.skipLabel}>둘러보기</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function getErrorMessage(code) {
  switch (code) {
    case 'auth/email-already-in-use': return '이미 사용 중인 이메일입니다';
    case 'auth/invalid-email': return '올바른 이메일 형식이 아닙니다';
    case 'auth/user-not-found': return '등록되지 않은 이메일입니다';
    case 'auth/wrong-password': return '비밀번호가 올바르지 않습니다';
    case 'auth/invalid-credential': return '이메일 또는 비밀번호를 확인해주세요';
    case 'auth/too-many-requests': return '잠시 후 다시 시도해주세요';
    default: return '로그인에 실패했습니다';
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface, justifyContent: 'center', paddingHorizontal: S.xxxl },
  logoArea: { alignItems: 'center', marginBottom: 48 },
  logoIcon: {
    width: 72, height: 72, borderRadius: 24, backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center', marginBottom: S.lg,
  },
  logoEmoji: { fontSize: 36 },
  formArea: { gap: S.md },
  toggleBtn: { alignItems: 'center', paddingVertical: S.sm },
  toggleText: { fontSize: 14, color: COLORS.textSecondary },
  toggleHighlight: { color: COLORS.primary, fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: S.xs },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: S.lg, fontSize: 13, color: COLORS.textTertiary },
  skipLabel: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 15 },
});
