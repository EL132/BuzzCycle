import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

import { VeloxColors, VeloxTypography } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: VeloxColors.electricLime,
        tabBarInactiveTintColor: VeloxColors.muted,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: VeloxColors.matteBlack,
          borderTopColor: '#1D1D20',
          height: 76,
          paddingTop: 8,
          paddingBottom: 12,
        },
        tabBarLabelStyle: {
          fontFamily: VeloxTypography.medium,
          fontSize: 12,
          letterSpacing: 0.3,
        },
        sceneStyle: {
          backgroundColor: VeloxColors.matteBlack,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Training',
          tabBarIcon: ({ color, size }) => <Ionicons name="timer-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Previous Workouts',
          tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
