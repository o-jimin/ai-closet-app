import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getPosts, toggleLike, deletePost } from '../../services/postService';
import { COLORS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function CommunityScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const data = await getPosts();
          if (active) { setPosts(data); setLoading(false); }
        } catch (e) { console.log(e.message); if (active) setLoading(false); }
      })();
      return () => { active = false; };
    })
  );

  async function loadPosts() {
    try { setRefreshing(true); setPosts(await getPosts()); }
    catch (e) { console.log(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }

  async function handleLike(postId) {
    await toggleLike(postId, user.uid);
    setPosts((p) => p.map((post) => {
      if (post.id !== postId) return post;
      const liked = post.likedBy?.includes(user.uid);
      return { ...post, likes: liked ? post.likes - 1 : post.likes + 1, likedBy: liked ? post.likedBy.filter((id) => id !== user.uid) : [...(post.likedBy || []), user.uid] };
    }));
  }

  function timeAgo(ts) {
    if (!ts?.seconds) return '';
    const m = Math.floor((Date.now() - ts.seconds * 1000) / 60000);
    if (m < 1) return '방금 전';
    if (m < 60) return `${m}분 전`;
    const h = Math.floor(m / 60);
    return h < 24 ? `${h}시간 전` : `${Math.floor(h / 24)}일 전`;
  }

  return (
    <View style={[T.screen, { paddingTop: insets.top }]}>
      <View style={T.header}>
        <Text style={T.h1}>소통</Text>
        <Text style={[T.caption, { marginTop: 4 }]}>다른 사람의 코디를 구경해보세요</Text>
      </View>
      {loading && posts.length === 0 ? <View style={[T.screen, T.center]}><ActivityIndicator size="small" color={COLORS.primary} /></View> : (
          <FlatList data={posts} keyExtractor={(i) => i.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadPosts(); }} tintColor={COLORS.primary} />}
            contentContainerStyle={posts.length === 0 ? { flexGrow: 1 } : { padding: S.lg }}
            ListEmptyComponent={
              <View style={T.emptyState}>
                <Text style={{ fontSize: 48, marginBottom: S.lg }}>💬</Text>
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#aaa' }}>아직 게시글이 없어요</Text>
                <Text style={{ fontSize: 13, color: '#ccc', marginTop: 6 }}>첫 코디를 공유해보세요!</Text>
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: COLORS.primary, borderRadius: 12, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}
                  onPress={() => navigation.navigate('CreatePost')}
                >
                  <Text style={{ fontSize: 16 }}>✏️</Text>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>코디 공유하기</Text>
                </TouchableOpacity>
              </View>
            }
            renderItem={({ item }) => {
              const liked = item.likedBy?.includes(user.uid);
              return (
                <View style={[T.card, { marginBottom: S.lg, padding: 0, overflow: 'hidden' }]}>
                  <View style={[T.rowBetween, { padding: S.lg }]}>
                    <View style={[T.row, { gap: S.md }]}>
                      <View style={[T.avatarSm, T.avatarPlaceholder]}>
                        <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 13 }}>{(item.authorName || '?')[0]}</Text>
                      </View>
                      <View>
                        <Text style={[T.body, { fontWeight: '600', fontSize: 14 }]}>{item.authorName}</Text>
                        <Text style={T.small}>{timeAgo(item.createdAt)}</Text>
                      </View>
                    </View>
                    {item.authorId === user.uid && (
                      <TouchableOpacity onPress={() => Alert.alert('게시글 삭제', '이 게시글을 삭제하시겠습니까?', [
                        { text: '취소', style: 'cancel' },
                        { text: '삭제', style: 'destructive', onPress: async () => {
                          await deletePost(item.id);
                          loadPosts();
                        }},
                      ])}>
                        <Text style={{ fontSize: 16 }}>🗑️</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <TouchableOpacity onPress={() => navigation.navigate('PostDetail', { post: item })} activeOpacity={0.9}>
                    <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
                  </TouchableOpacity>
                  {item.description ? <Text style={[T.body, { padding: S.lg, paddingBottom: S.sm }]} numberOfLines={2}>{item.description}</Text> : null}
                  <View style={[T.row, { padding: S.lg, paddingTop: S.sm, gap: S.xl }]}>
                    <TouchableOpacity style={T.row} onPress={() => handleLike(item.id)}>
                      <Text style={{ fontSize: 20, color: liked ? COLORS.like : COLORS.textTertiary }}>{liked ? '♥' : '♡'}</Text>
                      <Text style={[T.caption, { marginLeft: S.xs }]}>{item.likes || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={T.row} onPress={() => navigation.navigate('PostDetail', { post: item })}>
                      <Text style={{ fontSize: 18 }}>💬</Text>
                      <Text style={[T.caption, { marginLeft: S.xs }]}>{item.commentCount || 0}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />
        )}
      <TouchableOpacity style={T.fab} onPress={() => navigation.navigate('CreatePost')} activeOpacity={0.8}>
        <Text style={T.fabIcon}>✏️</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  postImage: { width: '100%', height: 300, backgroundColor: COLORS.placeholder },
});
