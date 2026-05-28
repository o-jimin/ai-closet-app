import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/home/HomeScreen';
import ClosetScreen from '../screens/closet/ClosetScreen';
import AddClothScreen from '../screens/closet/AddClothScreen';
import ClothDetailScreen from '../screens/closet/ClothDetailScreen';
import TravelScreen from '../screens/travel/TravelScreen';
import AddTripScreen from '../screens/travel/AddTripScreen';
import TripCodiScreen from '../screens/travel/TripCodiScreen';
import CommunityScreen from '../screens/community/CommunityScreen';
import CreatePostScreen from '../screens/community/CreatePostScreen';
import PostDetailScreen from '../screens/community/PostDetailScreen';
import MyPageScreen from '../screens/mypage/MyPageScreen';
import EditProfileScreen from '../screens/mypage/EditProfileScreen';
import SettingsScreen from '../screens/mypage/SettingsScreen';
import { COLORS } from '../utils/constants';

const Tab = createBottomTabNavigator();
const ClosetStack = createNativeStackNavigator();
const TravelStack = createNativeStackNavigator();
const CommunityStack = createNativeStackNavigator();
const MyPageStack = createNativeStackNavigator();

const stackScreenOptions = {
  headerStyle: { backgroundColor: '#fff', elevation: 0, shadowOpacity: 0, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  headerTintColor: COLORS.text,
  headerTitleStyle: { fontWeight: '700', fontSize: 17 },
  headerBackTitleVisible: false,
};

function ClosetStackNavigator() {
  return (
    <ClosetStack.Navigator screenOptions={stackScreenOptions}>
      <ClosetStack.Screen name="ClosetMain" component={ClosetScreen} options={{ headerShown: false }} />
      <ClosetStack.Screen name="AddCloth" component={AddClothScreen} options={{ title: '옷 등록' }} />
      <ClosetStack.Screen name="ClothDetail" component={ClothDetailScreen} options={{ title: '상세 정보' }} />
    </ClosetStack.Navigator>
  );
}

function TravelStackNavigator() {
  return (
    <TravelStack.Navigator screenOptions={stackScreenOptions}>
      <TravelStack.Screen name="TravelMain" component={TravelScreen} options={{ headerShown: false }} />
      <TravelStack.Screen name="AddTrip" component={AddTripScreen} options={{ title: '여행 등록' }} />
      <TravelStack.Screen name="TripCodi" component={TripCodiScreen} options={{ title: '여행 코디' }} />
    </TravelStack.Navigator>
  );
}

function CommunityStackNavigator() {
  return (
    <CommunityStack.Navigator screenOptions={stackScreenOptions}>
      <CommunityStack.Screen name="CommunityMain" component={CommunityScreen} options={{ headerShown: false }} />
      <CommunityStack.Screen name="CreatePost" component={CreatePostScreen} options={{ title: '코디 공유' }} />
      <CommunityStack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: '게시글' }} />
    </CommunityStack.Navigator>
  );
}

function MyPageStackNavigator() {
  return (
    <MyPageStack.Navigator screenOptions={stackScreenOptions}>
      <MyPageStack.Screen name="MyPageMain" component={MyPageScreen} options={{ headerShown: false }} />
      <MyPageStack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: '프로필 수정' }} />
      <MyPageStack.Screen name="Settings" component={SettingsScreen} options={{ title: '설정' }} />
    </MyPageStack.Navigator>
  );
}

function TabIcon({ emoji }) {
  return <Text style={{ fontSize: 24 }}>{emoji}</Text>;
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.text,
        tabBarInactiveTintColor: COLORS.textTertiary,
        tabBarStyle: {
          height: 85,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          backgroundColor: '#fff',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="Closet" component={ClosetStackNavigator}
        options={{ tabBarLabel: '옷장', tabBarIcon: () => <TabIcon emoji="👗" /> }}
        listeners={({ navigation }) => ({ tabPress: () => navigation.navigate('Closet', { screen: 'ClosetMain' }) })} />
      <Tab.Screen name="Travel" component={TravelStackNavigator}
        options={{ tabBarLabel: '여행', tabBarIcon: () => <TabIcon emoji="✈️" /> }}
        listeners={({ navigation }) => ({ tabPress: () => navigation.navigate('Travel', { screen: 'TravelMain' }) })} />
      <Tab.Screen name="Home" component={HomeScreen}
        options={{ tabBarLabel: '홈', tabBarIcon: () => <TabIcon emoji="🏠" /> }} />
      <Tab.Screen name="Community" component={CommunityStackNavigator}
        options={{ tabBarLabel: '소통', tabBarIcon: () => <TabIcon emoji="💬" /> }}
        listeners={({ navigation }) => ({ tabPress: () => navigation.navigate('Community', { screen: 'CommunityMain' }) })} />
      <Tab.Screen name="MyPage" component={MyPageStackNavigator}
        options={{ tabBarLabel: '마이', tabBarIcon: () => <TabIcon emoji="👤" /> }}
        listeners={({ navigation }) => ({ tabPress: () => navigation.navigate('MyPage', { screen: 'MyPageMain' }) })} />
    </Tab.Navigator>
  );
}
