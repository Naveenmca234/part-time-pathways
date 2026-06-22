import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { WorkerHomeScreen } from "../../screens/main/WorkerHomeScreen";
import { WorkGiverHomeScreen } from "../../screens/main/WorkGiverHomeScreen";
import { AvailableJobsScreen } from "../../screens/main/AvailableJobsScreen";
import { MyBookingsScreen } from "../../screens/main/MyBookingsScreen";
import { ProfileScreen } from "../../screens/main/ProfileScreen";
import { SettingsScreen } from "../../screens/main/SettingsScreen";
import { PostJobScreen } from "../../screens/main/PostJobScreen";
import { FieldVerificationScreen } from "../../screens/main/FieldVerificationScreen";
import { AiWorkspaceScreen } from "../../screens/main/AiWorkspaceScreen";
import { AdminReviewScreen } from "../../screens/main/AdminReviewScreen";
import { ProductionReadyScreen } from "../../screens/main/ProductionReadyScreen";

const Tab = createBottomTabNavigator();

export function MainTabs() {
  const { role } = useAuth();
  if (role === "ADMIN") {
    return (
      <Tab.Navigator screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: "#888",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "700" },
        tabBarStyle: { height: 68, paddingBottom: 8, paddingTop: 7 },
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = { Review: "analytics-outline", AI: "sparkles-outline",
            Final: "shield-checkmark-outline", Settings: "settings-outline" };
          return <Ionicons name={map[route.name] || "ellipse-outline"} size={size} color={color} />;
        }
      })}>
        <Tab.Screen name="Review" component={AdminReviewScreen} />
        <Tab.Screen name="AI" component={AiWorkspaceScreen} />
        <Tab.Screen name="Final" component={ProductionReadyScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    );
  }
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: "#888",
        tabBarLabelStyle: { fontSize: 12, fontWeight: "700" },
        tabBarStyle: { height: 68, paddingBottom: 8, paddingTop: 7 },
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: "home-outline",
            Jobs: "briefcase-outline",
            Bookings: "calendar-outline",
            Profile: "person-outline",
            Settings: "settings-outline",
            Field: "location-outline",
            Post: "add-circle-outline",
            AI: "sparkles-outline",
            Final: "shield-checkmark-outline"
          };
          return <Ionicons name={map[route.name] || "ellipse-outline"} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={role === "WORKER" ? WorkerHomeScreen : WorkGiverHomeScreen} />
      <Tab.Screen name="Jobs" component={AvailableJobsScreen} options={{ title: role === "WORKER" ? "Jobs" : "Posted" }} />
      <Tab.Screen name="Bookings" component={MyBookingsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="AI" component={AiWorkspaceScreen} options={{ title: "AI" }} />
      {role === "WORKER" && <Tab.Screen name="Field" component={FieldVerificationScreen} options={{ title: "Proof" }} />}
      <Tab.Screen name="Final" component={ProductionReadyScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
      {role === "WORK_GIVER" && <Tab.Screen name="Post" component={PostJobScreen} />}
    </Tab.Navigator>
  );
}
