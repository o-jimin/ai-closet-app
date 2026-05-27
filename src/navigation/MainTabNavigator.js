import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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
  headerStyle: {
    backgroundColor: COLORS.surface,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  headerTintColor: COLORS.text,
  headerTitleStyle: { fontWeight: '700', fontSize: 18 },
  headerBackTitleVisible: false,
};

function ClosetStackNavigator() {
  return (
    <ClosetStack.Navigator screenOptions={stackScreenOptions}>
      <ClosetStack.Screen name="ClosetMain" component={ClosetScreen} options={{ title: '옷장' }} />
      <ClosetStack.Screen name="AddCloth" component={AddClothScreen} options={{ title: '옷 등록' }} />
      <ClosetStack.Screen name="ClothDetail" component={ClothDetailScreen} options={{ title: '상세 정보' }} />
    </ClosetStack.Navigator>
  );
}

function TravelStackNavigator() {
  return (
    <TravelStack.Navigator screenOptions={stackScreenOptions}>
      <TravelStack.Screen name="TravelMain" component={TravelScreen} options={{ title: '여행' }} />
      <TravelStack.Screen name="AddTrip" component={AddTripScreen} options={{ title: '여행 등록' }} />
      <TravelStack.Screen name="TripCodi" component={TripCodiScreen} options={{ title: '여행 코디' }} />
    </TravelStack.Navigator>
  );
}

function CommunityStackNavigator() {
  return (
    <CommunityStack.Navigator screenOptions={stackScreenOptions}>
      <CommunityStack.Screen name="CommunityMain" component={CommunityScreen} options={{ title: '소통' }} />
      <CommunityStack.Screen name="CreatePost" component={CreatePostScreen} options={{ title: '코디 공유' }} />
      <CommunityStack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: '게시글' }} />
    </CommunityStack.Navigator>
  );
}

function MyPageStackNavigator() {
  return (
    <MyPageStack.Navigator screenOptions={stackScreenOptions}>
      <MyPageStack.Screen name="MyPageMain" component={MyPageScreen} options={{ title: '마이페이지' }} />
      <MyPageStack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: '프로필 수정' }} />
      <MyPageStack.Screen name="Settings" component={SettingsScreen} options={{ title: '설정' }} />
    </MyPageStack.Navigator>
  );
}

const TAB_CONFIG = {
  Home: { label: '홈', icon: 'home', iconFocused: 'home' },
  Closet: { label: '옷장', icon: 'hanger', iconFocused: 'hanger' },
  Travel: { label: '여행', icon: 'airplane', iconFocused: 'airplane' },
  Community: { label: '소통', icon: 'chat-outline', iconFocused: 'chat' },
  MyPage: { label: '마이', icon: 'account-outline', iconFocused: 'account' },
};

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const config = TAB_CONFIG[route.name];
          const iconName = focused ? config.iconFocused : config.icon;
          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textTertiary,
        tabBarStyle: {
          height: 64,
          paddingBottom: 10,
          paddingTop: 6,
          borderTopWidth: 0,
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
          backgroundColor: COLORS.surface,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', letterSpacing: 0.2 },
        headerStyle: {
          backgroundColor: COLORS.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.divider,
        },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
      })}
    >
      <Tab.Screen
        name="Home" component={HomeScreen}
        options={{ title: TAB_CONFIG.Home.label, tabBarLabel: TAB_CONFIG.Home.label }}
      />
      <Tab.Screen
        name="Closet" component={ClosetStackNavigator}
        options={{ headerShown: false, tabBarLabel: TAB_CONFIG.Closet.label }}
      />
      <Tab.Screen
        name="Travel" component={TravelStackNavigator}
        options={{ headerShown: false, tabBarLabel: TAB_CONFIG.Travel.label }}
      />
      <Tab.Screen
        name="Community" component={CommunityStackNavigator}
        options={{ headerShown: false, tabBarLabel: TAB_CONFIG.Community.label }}
      />
      <Tab.Screen
        name="MyPage" component={MyPageStackNavigator}
        options={{ headerShown: false, tabBarLabel: TAB_CONFIG.MyPage.label }}
      />
    </Tab.Navigator>
  );
}
