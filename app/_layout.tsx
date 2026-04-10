// ─────────────────────────────────────────────────────────────────────────────
// Root layout – wraps entire app in SQLiteProvider so every screen can call
// useSQLiteContext() safely. Database migration runs before children render.
// ─────────────────────────────────────────────────────────────────────────────
import { Colors } from "@/src/constants/colors";
import { DATABASE_NAME, migrateDbIfNeeded } from "@/src/database/db";
import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Suspense } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

function DbLoadingFallback() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <Suspense fallback={<DbLoadingFallback />}>
      <SQLiteProvider
        databaseName={DATABASE_NAME}
        onInit={migrateDbIfNeeded}
        useSuspense
      >
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="modals"
            options={{ presentation: "modal", headerShown: false }}
          />
        </Stack>
      </SQLiteProvider>
    </Suspense>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background,
  },
});
