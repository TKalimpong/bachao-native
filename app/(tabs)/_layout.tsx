import { Tabs } from 'expo-router';
import { Home, Wallet, PlusCircle, Users, Zap } from 'lucide-react-native';
import { View } from 'react-native';
import { useStore } from '../../store/useStore';

export default function TabLayout() {
  const language = useStore((s) => s.language);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#f3f4f6',
          height: 64,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarActiveTintColor: '#f97316',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: language === 'en' ? 'Home' : 'होम',
          tabBarIcon: ({ color }) => <Home size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="envelopes"
        options={{
          title: language === 'en' ? 'Envelopes' : 'लिफ़ाफ़े',
          tabBarIcon: ({ color }) => <Wallet size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <View
              className="w-14 h-14 rounded-full items-center justify-center -mt-5"
              style={{ backgroundColor: focused ? '#111827' : '#f97316' }}
            >
              <PlusCircle size={28} color="#ffffff" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="family"
        options={{
          title: language === 'en' ? 'Family' : 'परिवार',
          tabBarIcon: ({ color }) => <Users size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="premium"
        options={{
          title: language === 'en' ? 'Pro' : 'प्रो',
          tabBarIcon: ({ color, focused }) => (
            <View>
              <Zap size={20} color={color} />
              {!focused && (
                <View className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full" />
              )}
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
