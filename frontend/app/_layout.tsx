import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { logoutUser, restoreSession } from "../src/authSlice";
import { registerUnauthorizedHandler } from "../src/session";
import { store, useAppDispatch, useAppSelector } from "../src/store";
import { colors } from "../src/ui";

function AppNavigator() {
  const dispatch = useAppDispatch();
  const { initialized, token } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const unregister = registerUnauthorizedHandler(() => {
      dispatch(logoutUser());
    });
    dispatch(restoreSession());
    return unregister;
  }, [dispatch]);

  if (!initialized) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!token} redirectTo="/">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={Boolean(token)} redirectTo="/login">
        <Stack.Screen name="(private)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AppNavigator />
    </Provider>
  );
}
