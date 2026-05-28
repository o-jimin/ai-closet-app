import React, { useState, useEffect } from 'react';
import { View, Text, Image, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { getComments, addComment, toggleLike, deleteComment, deletePost } from '../../services/postService';
import { COLORS } from '../../utils/constants';
import { T, S, R } from '../../utils/theme';

export default function PostDetailScreen({ route, navigation }) {
  const { user } = useAuth();
  const { post } = route.params;
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [likes, setLikes] = useState(post.likes || 0);
  const [liked, setLiked] = useState(post.likedBy?.includes(user.uid));

  useEffect(() => { loadComments(); }, []);

  // 댓글 수가 바뀌면 피드로 돌아갈 때 반영되도록 navigation params 업데이트
  useEffect(() => {
    navigation.setParams({ updatedCommentCount: comments.length });
  }, [comments.length]);

  async function loadComments() {
    try { setComments(await getComments(post.id)); } catch (e) { console.log(e.message); }
  }
  async function handleComment() {
    if (!newComment.trim()) return;
    try { await addComment(post.id, user, newComment.trim()); setNewComment(''); loadComments(); }
    catch (e) { console.log(e.message); }
  }
  async function handleDeleteComment(commentId) {
    Alert.alert('댓글 삭제', '이 댓글을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: async () => {
        try { await deleteComment(post.id, commentId); loadComments(); }
        catch (e) { console.log(e.message); }
      }},
    ]);
  }
  async function handleLike() {
    const r = await toggleLike(post.id, user.uid);
    setLiked(r); setLikes((p) => r ? p + 1 : p - 1);
  }
  function timeAgo(ts) {
    if (!ts?.seconds) return '';
    const m = Math.floor((Date.now() - ts.seconds * 1000) / 60000);
    if (m < 1) return '방금 전';
    if (m < 60) return `${m}분 전`;
    const h = Math.floor(m / 60);
    return h < 24 ? `${h}시간 전` : `${Math.floor(h / 24)}일 전`;
  }

  const header = (
    <View>
      <Image source={{ uri: post.imageUrl }} style={styles.image} />
      <View style={{ padding: S.xl }}>
        <View style={[T.rowBetween, { marginBottom: S.md }]}>
          <View style={[T.row, { gap: S.md }]}>
            <View style={[T.avatarMd, T.avatarPlaceholder]}>
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18 }}>{(post.authorName || '?')[0]}</Text>
            </View>
            <Text style={[T.body, { fontWeight: '700' }]}>{post.authorName}</Text>
          </View>
          {post.authorId === user.uid && (
            <TouchableOpacity onPress={() => Alert.alert('게시글 삭제', '이 게시글을 삭제하시겠습니까?', [
              { text: '취소', style: 'cancel' },
              { text: '삭제', style: 'destructive', onPress: async () => {
                await deletePost(post.id);
                navigation.goBack();
              }},
            ])}>
              <Text style={{ fontSize: 16 }}>🗑️</Text>
            </TouchableOpacity>
          )}
        </View>
        {post.description ? <Text style={[T.body, { marginBottom: S.lg }]}>{post.description}</Text> : null}
        <View style={T.rowBetween}>
          <TouchableOpacity style={T.row} onPress={handleLike}>
            <Text style={{ fontSize: 22, color: liked ? COLORS.like : COLORS.textTertiary }}>{liked ? '♥' : '♡'}</Text>
            <Text style={[T.caption, { marginLeft: S.sm }]}>{likes}</Text>
          </TouchableOpacity>
          <Text style={T.small}>댓글 {comments.length}개</Text>
        </View>
      </View>
      <View style={T.dividerThick} />
      <Text style={[T.sectionTitle, { paddingHorizontal: S.xl, paddingTop: S.lg }]}>댓글</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={T.screenWhite} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <FlatList data={comments} ListHeaderComponent={header} keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingBottom: S.xl }}
        renderItem={({ item }) => (
          <View style={styles.commentRow}>
            <View style={[T.avatarSm, T.avatarPlaceholder]}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>{(item.authorName || '?')[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={[T.row, { gap: S.sm }]}>
                <Text style={styles.commentAuthor}>{item.authorName}</Text>
                <Text style={T.small}>{timeAgo(item.createdAt)}</Text>
              </View>
              <Text style={[T.body, { marginTop: 2 }]}>{item.text}</Text>
            </View>
            {item.authorId === user.uid && (
              <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteComment(item.id)}>
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
      <View style={styles.inputBar}>
        <TextInput style={styles.commentInput} placeholder="댓글을 입력하세요..." placeholderTextColor={COLORS.textTertiary}
          value={newComment} onChangeText={setNewComment} maxLength={200} />
        <TouchableOpacity style={styles.sendBtn} onPress={handleComment}>
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>전송</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 360, backgroundColor: COLORS.placeholder },
  commentRow: {
    flexDirection: 'row', paddingHorizontal: S.xl, paddingVertical: S.md,
    gap: S.md, alignItems: 'flex-start',
  },
  commentAuthor: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  deleteBtn: { paddingLeft: S.sm, paddingVertical: S.xs },
  deleteIcon: { fontSize: 14 },
  inputBar: { flexDirection: 'row', padding: S.md, borderTopWidth: 1, borderTopColor: COLORS.divider, backgroundColor: COLORS.surface, gap: S.sm },
  commentInput: { flex: 1, backgroundColor: COLORS.inputBg, borderRadius: R.full, paddingHorizontal: S.lg, paddingVertical: S.sm, fontSize: 14, color: COLORS.text },
  sendBtn: { backgroundColor: COLORS.primary, borderRadius: R.full, paddingHorizontal: S.lg, justifyContent: 'center' },
});
