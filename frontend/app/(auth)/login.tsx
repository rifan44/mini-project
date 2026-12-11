import { useState } from "react";
import { Link, useRouter } from "expo-router";
import { Button, Pressable, Text, TextInput, View } from "react-native";
import { loginUser } from "../../src/authSlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { styles } from "../../src/ui";

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { busy, error } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit() {
    try {
      await dispatch(loginUser({ email: email.trim(), password })).unwrap();
      router.replace("/");
    } catch {
      // Kesalahan ditampilkan dari Redux di bawah form.
    }
  }

  return (
    <View style={styles.centered}>
      <Text style={styles.title}>Personal Inventory</Text>
      <Text style={styles.subtitle}>Masuk untuk mengelola barang milik Anda.</Text>
      <Text style={styles.label}>Email</Text>
      <TextInput
        accessibilityLabel="Email"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="nama@email.com"
      />
      <Text style={styles.label}>Kata sandi</Text>
      <TextInput
        accessibilityLabel="Kata sandi"
        autoCapitalize="none"
        autoComplete="password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 8 karakter"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        title={busy ? "Memeriksa..." : "Masuk"}
        onPress={submit}
        disabled={busy || !email.trim() || !password}
      />
      <Link href="/register" asChild>
        <Pressable accessibilityRole="link">
          <Text style={styles.muted}>Belum punya akun? Daftar</Text>
        </Pressable>
      </Link>
    </View>
  );
}
