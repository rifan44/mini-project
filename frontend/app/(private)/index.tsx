import { useCallback, useEffect, useState } from "react";
import { Link, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { logoutUser } from "../../src/authSlice";
import { createCategory, fetchCategories } from "../../src/categorySlice";
import { fetchItems } from "../../src/inventorySlice";
import { cancelItemReminders, syncItemReminders } from "../../src/notifications";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { colors, styles } from "../../src/ui";

function dateLabel(value: string | null) {
  if (!value) return "Belum diatur";
  const parsed = new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: value.includes(":") ? "short" : undefined });
}

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, token } = useAppSelector((state) => state.auth);
  const { items, busy, loaded, error } = useAppSelector((state) => state.inventory);
  const { items: categories, busy: categoriesBusy, error: categoriesError } =
    useAppSelector((state) => state.categories);
  const [categoryName, setCategoryName] = useState("");
  const [query, setQuery] = useState("");
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);

  const loadData = useCallback(() => {
    if (token) {
      dispatch(fetchItems());
      dispatch(fetchCategories());
    }
  }, [dispatch, token]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!token || !loaded) return;
    syncItemReminders(items)
      .then((result) => setReminderMessage(
        result.permissionGranted
          ? result.scheduled
            ? `${result.scheduled} pengingat lokal aktif.`
            : null
          : "Izin notifikasi belum diberikan. Barang tetap tersimpan tanpa pengingat.",
      ))
      .catch(() => setReminderMessage("Pengingat lokal belum dapat disinkronkan."));
  }, [items, loaded, token]);

  async function addCategory() {
    const name = categoryName.trim();
    if (!name) return;
    try {
      await dispatch(createCategory(name)).unwrap();
      setCategoryName("");
    } catch { /* Pesan error tampil pada kartu kategori. */ }
  }

  async function logout() {
    await cancelItemReminders().catch(() => undefined);
    await dispatch(logoutUser());
    router.replace("/login");
  }

  const visibleItems = items.filter((item) =>
    `${item.name} ${item.category_name || ""} ${item.storage_location || ""}`
      .toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={[styles.row, { justifyContent: "space-between" }]}>
        <View>
          <Text style={styles.muted}>Halo, {user?.name || "pengguna"}</Text>
          <Text style={styles.title}>Inventaris saya</Text>
        </View>
        <Button title="Keluar" onPress={logout} />
      </View>

      <View style={styles.row}>
        <View style={[styles.card, { flex: 1, minWidth: 120 }]}>
          <Text style={styles.muted}>Jenis barang</Text>
          <Text style={styles.title}>{items.length}</Text>
        </View>
        <View style={[styles.card, { flex: 1, minWidth: 120 }]}>
          <Text style={styles.muted}>Kategori</Text>
          <Text style={styles.title}>{categories.length}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Kategori barang</Text>
        {categoriesBusy ? <ActivityIndicator color={colors.primary} /> : null}
        {categories.length ? (
          <Text style={styles.muted}>{categories.map((category) => category.name).join(" · ")}</Text>
        ) : (
          <Text style={styles.muted}>Tambahkan kategori untuk mulai mencatat barang.</Text>
        )}
        <View style={styles.row}>
          <TextInput
            accessibilityLabel="Nama kategori baru"
            style={[styles.input, { flex: 1, minWidth: 180 }]}
            value={categoryName}
            onChangeText={setCategoryName}
            maxLength={100}
            placeholder="Contoh: Elektronik"
          />
          <Button title="Tambah" onPress={addCategory} disabled={!categoryName.trim()} />
        </View>
        {categoriesError ? <Text style={styles.error}>{categoriesError}</Text> : null}
      </View>

      <TextInput
        accessibilityLabel="Cari barang"
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder="Cari nama, kategori, atau lokasi"
      />

      <Link href="/create" asChild>
        <Pressable accessibilityRole="button" style={StyleSheet.flatten([styles.card, { backgroundColor: colors.primary }])}>
          <Text style={{ color: "white", fontWeight: "700", textAlign: "center" }}>+ Tambah barang</Text>
        </Pressable>
      </Link>

      {reminderMessage ? <Text style={styles.muted}>{reminderMessage}</Text> : null}
      {busy && items.length === 0 ? (
        <ActivityIndicator color={colors.primary} />
      ) : error ? (
        <View style={styles.card}>
          <Text style={styles.error}>{error}</Text>
          <Button title="Coba lagi" onPress={loadData} />
        </View>
      ) : visibleItems.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.subtitle}>{query ? "Barang tidak ditemukan." : "Belum ada barang. Tambahkan barang pertama Anda."}</Text>
        </View>
      ) : visibleItems.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => router.push({ pathname: "/detail/[id]", params: { id: String(item.id) } })}
          style={styles.card}
        >
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{item.name}</Text>
          <Text style={styles.muted}>{item.category_name || "Barang"} · {item.quantity} {item.unit}</Text>
          <Text style={styles.muted}>Lokasi: {item.storage_location || "Belum diatur"}</Text>
          {item.expires_at ? <Text style={styles.muted}>Kedaluwarsa: {dateLabel(item.expires_at)}</Text> : null}
          {item.photo_name ? <Text style={styles.muted}>Memiliki foto barang</Text> : null}
        </Pressable>
      ))}
    </ScrollView>
  );
}
