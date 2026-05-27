import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getPosts, toggleLike } from '../../services/postService';
import { COLORS } from '../../utils/constants';
import { T, S, R, SHADOW } from '../../utils/theme';

export default function CommunityScreen({ navigation }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { loadPosts(); }, []));

  async function loadPosts() {
    try { if (!refreshing) setLoading(true); setPosts(await getPosts()); }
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
    <View style={T.screen}>
      {loading ? <View style={[T.screen, T.center]}><ActivityIndicator size="large" color={COLORS.primary} /></View> :
        posts.length === 0 ? (
          <View style={T.emptyState}>
            <Text style={{ fontSize: 48, marginBottom: S.lg }}>💬</Text>
            <Text style={[T.body, { fontWeight: '600' }]}>아직 게시글이 없어요</Text>
            <Text style={[T.caption, { marginTop: S.xs }]}>첫 코디를 공유해보세요!</Text>
          </View>
        ) : (
          <FlatList data={posts} keyExtractor={(i) => i.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadPosts(); }} tintColor={COLORS.primary} />}
            contentContainerStyle={{ padding: S.lg }}
            renderItem={({ item }) => {
              const liked = item.likedBy?.includes(user.uid);
              return (
                <View style={[T.card, { marginBottom: S.lg, padding: 0, overflow: 'hidden' }]}>
                  <View style={[T.row, { padding: S.lg, gap: S.md }]}>
                    <View style={[T.avatarSm, T.avatarPlaceholder]}>
                      <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 13 }}>{(item.authorName || '?')[0]}</Text>
                    </View>
                    <View>
                      <Text style={[T.body, { fontWeight: '600', fontSize: 14 }]}>{item.authorName}</Text>
                      <Text style={T.small}>{timeAgo(item.createdAt)}</Text>
                    </View>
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
        <Text style={T.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  postImage: { width: '100%', height: 300, backgroundColor: COLORS.placeholder },
});
