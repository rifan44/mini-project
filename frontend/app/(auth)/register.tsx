import { useState } from "react";
import { Link, useRouter } from "expo-router";
import { Button, Pressable, Text, TextInput, View } from "react-native";
import { registerUser } from "../../src/authSlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { styles } from "../../src/ui";

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { busy, error } = useAppSelector((state) => state.auth);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit() {
    try {
      await dispatch(
        registerUser({ name: name.trim(), email: email.trim(), password }),
      ).unwrap();
      router.replace("/");
    } catch {
      // Kesalahan ditampilkan dari Redux di bawah form.
    }
  }

  return (
    <View style={styles.centered}>
      <Text style={styles.title}>Buat akun</Text>
      <Text style={styles.subtitle}>
        Data inventaris yang Anda simpan hanya terlihat pada akun ini.
      </Text>
      <Text style={styles.label}>Nama</Text>
      <TextInput
        accessibilityLabel="Nama"
        style={styles.input}
        value={name}
        onChangeText={setName}
        maxLength={100}
        placeholder="Nama lengkap"
      />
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
        autoComplete="new-password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 8 karakter"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        title={busy ? "Membuat akun..." : "Daftar"}
        onPress={submit}
        disabled={busy || !name.trim() || !email.trim() || password.length < 8}
      />
      <Link href="/login" asChild>
        <Pressable accessibilityRole="link">
          <Text style={styles.muted}>Sudah punya akun? Masuk</Text>
        </Pressable>
      </Link>
    </View>
  );
}
