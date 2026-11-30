import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

import LoginScreen from "../screens/LoginScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import RegisterScreen from "../screens/RegisterScreen";
import PublicationsScreen from "../screens/PublicationsScreen";
import PublicationDetailsScreen from "../screens/PublicationDetailsScreen";
import AnnoncesScreen from "../screens/AnnoncesScreen";
import ProfilScreen from "../screens/ProfilScreen";
import AdminHomeScreen from "../screens/AdminHomeScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#F5F9FF",
    card: "#FFFFFF",
    text: "#1E293B",
    border: "#DCE6F1",
    primary: "#1565C0"
  }
};

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: "#1565C0",
        tabBarInactiveTintColor: "#64748B",
        tabBarStyle: styles.tabBar,
        headerStyle: styles.header,
        headerTintColor: "#0D47A1",
        headerTitleStyle: styles.headerTitle,
        tabBarIcon: ({ color, size }) => {
          let iconName = "ellipse-outline";
          if (route.name === "Publications") iconName = "chatbubbles-outline";
          else if (route.name === "Annonces") iconName = "megaphone-outline";
          else if (route.name === "Profil") iconName = "person-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Publications" component={PublicationsScreen} />
      <Tab.Screen name="Annonces" component={AnnoncesScreen} />
      <Tab.Screen name="Profil" component={ProfilScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#1565C0" />
      </View>
    );
  }

  const estAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: styles.header,
          headerTintColor: "#0D47A1",
          headerTitleStyle: styles.headerTitle,
          contentStyle: styles.content
        }}
      >
        {user ? (
          estAdmin ? (
            <Stack.Screen
              name="AdminHome"
              component={AdminHomeScreen}
              options={{ headerShown: false }}
            />
          ) : (
            <>
              <Stack.Screen
                name="Main"
                component={AppTabs}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="PublicationDetails"
                component={PublicationDetailsScreen}
                options={{ title: "Détails de la publication" }}
              />
            </>
          )
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ title: "Mot de passe oublié" }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: "Créer un compte" }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F9FF"
  },
  tabBar: {
    backgroundColor: "#FFFFFF",
    borderTopColor: "#DCE6F1"
  },
  header: { backgroundColor: "#FFFFFF" },
  headerTitle: { color: "#1E293B", fontWeight: "bold" },
  content: { backgroundColor: "#F5F9FF" }
});
