import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ClosetScreen from './src/screens/ClosetScreen';
import TravelScreen from './src/screens/TravelScreen';
import HomeScreen from './src/screens/HomeScreen';
import CommunityScreen from './src/screens/CommunityScreen';
import MyPageScreen from './src/screens/MyPageScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator initialRouteName="Home">
        <Tab.Screen name="Closet" component={ClosetScreen} options={{ title: '옷장' }} />
        <Tab.Screen name="Travel" component={TravelScreen} options={{ title: '여행' }} />
        <Tab.Screen name="Home" component={HomeScreen} options={{ title: '홈' }} />
        <Tab.Screen name="Community" component={CommunityScreen} options={{ title: '소통' }} />
        <Tab.Screen name="MyPage" component={MyPageScreen} options={{ title: '마이페이지' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
