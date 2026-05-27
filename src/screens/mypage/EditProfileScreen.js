import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../../firebase.config';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../utils/constants';
import { T, S } from '../../utils/theme';

export default function EditProfileScreen({ navigation }) {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!displayName.trim()) return Alert.alert('입력 오류', '닉네임을 입력해주세요');
    try {
      setLoading(true);
      await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      await updateDoc(doc(db, 'users', user.uid), { displayName: displayName.trim(), updatedAt: serverTimestamp() });
      Alert.alert('저장 완료', '프로필이 수정되었습니다');
      navigation.goBack();
    } catch (e) { Alert.alert('오류', e.message); }
    finally { setLoading(false); }
  }

  return (
    <View style={[T.screenWhite, { padding: S.xl }]}>
      <Text style={T.sectionTitle}>닉네임</Text>
      <TextInput style={T.input} value={displayName} onChangeText={setDisplayName}
        placeholder="닉네임을 입력하세요" placeholderTextColor={COLORS.textTertiary} maxLength={20} />
      <TouchableOpacity style={[T.btnPrimary, { marginTop: S.xxxl }, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        <Text style={T.btnPrimaryLabel}>{loading ? '저장 중...' : '저장'}</Text>
      </TouchableOpacity>
    </View>
  );
}
