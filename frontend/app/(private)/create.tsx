import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, Button, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { fetchCategories } from "../../src/categorySlice";
import { createItem } from "../../src/inventorySlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { colors, styles } from "../../src/ui";

export default function CreateItemScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { items: categories, busy: categoriesBusy, error: categoriesError } = useAppSelector((state) => state.categories);
  const { busy, error } = useAppSelector((state) => state.inventory);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("pcs");
  const [storageLocation, setStorageLocation] = useState("");
  const [acquiredAt, setAcquiredAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);
  const selectedCategoryId = categoryId ?? categories[0]?.id ?? null;

  async function save() {
    setLocalError(null);
    const amount = Number(quantity);
    if (!name.trim() || !selectedCategoryId || !Number.isFinite(amount) || amount < 0 || !unit.trim()) {
      setLocalError("Isi nama barang, pilih kategori, dan periksa jumlah serta satuannya.");
      return;
    }
    if (acquiredAt && !/^\d{4}-\d{2}-\d{2}$/.test(acquiredAt)) {
      setLocalError("Tanggal perolehan gunakan format YYYY-MM-DD.");
      return;
    }
    if (expiresAt && !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) {
      setLocalError("Tanggal kedaluwarsa gunakan format YYYY-MM-DD.");
      return;
    }
    if (reminderAt && !Number.isFinite(Date.parse(reminderAt))) {
      setLocalError("Pengingat gunakan tanggal dan waktu ISO beserta zona waktu.");
      return;
    }
    try {
      await dispatch(createItem({
        category_id: selectedCategoryId,
        name: name.trim(),
        description: description.trim() || null,
        quantity: amount,
        unit: unit.trim(),
        storage_location: storageLocation.trim() || null,
        acquired_at: acquiredAt || null,
        expires_at: expiresAt || null,
        reminder_at: reminderAt || null,
      })).unwrap();
      router.replace("/");
    } catch { /* Error API ditampilkan di bawah tombol. */ }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.title}>Tambah barang</Text>
      <Text style={styles.label}>Nama barang</Text>
      <TextInput accessibilityLabel="Nama barang" style={styles.input} value={name} onChangeText={setName} maxLength={150} placeholder="Contoh: Laptop kerja" />

      <Text style={styles.label}>Kategori</Text>
      {categoriesBusy ? <ActivityIndicator color={colors.primary} /> : null}
      {categories.length ? (
        <View style={styles.row}>
          {categories.map((category) => (
            <Pressable key={category.id} onPress={() => setCategoryId(category.id)} style={[styles.card, selectedCategoryId === category.id ? styles.selected : null]}>
              <Text>{category.name}</Text>
            </Pressable>
          ))}
        </View>
      ) : <Text style={styles.muted}>Tambahkan kategori dari halaman utama terlebih dahulu.</Text>}
      {categoriesError ? <Text style={styles.error}>{categoriesError}</Text> : null}

      <Text style={styles.label}>Jumlah dan satuan</Text>
      <View style={styles.row}>
        <TextInput accessibilityLabel="Jumlah barang" style={[styles.input, { flex: 1, minWidth: 110 }]} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" placeholder="1" />
        <TextInput accessibilityLabel="Satuan barang" style={[styles.input, { flex: 1, minWidth: 110 }]} value={unit} onChangeText={setUnit} maxLength={30} placeholder="pcs" />
      </View>

      <Text style={styles.label}>Lokasi penyimpanan</Text>
      <TextInput accessibilityLabel="Lokasi penyimpanan" style={styles.input} value={storageLocation} onChangeText={setStorageLocation} maxLength={150} placeholder="Contoh: Rak kerja" />

      <Text style={styles.label}>Deskripsi (opsional)</Text>
      <TextInput accessibilityLabel="Deskripsi barang" style={[styles.input, { minHeight: 90, textAlignVertical: "top" }]} value={description} onChangeText={setDescription} multiline maxLength={5000} placeholder="Catatan kondisi atau informasi barang" />

      <Text style={styles.label}>Tanggal diperoleh (opsional)</Text>
      <TextInput accessibilityLabel="Tanggal diperoleh" style={styles.input} value={acquiredAt} onChangeText={setAcquiredAt} placeholder="YYYY-MM-DD" />
      <Text style={styles.label}>Tanggal kedaluwarsa (opsional)</Text>
      <TextInput accessibilityLabel="Tanggal kedaluwarsa" style={styles.input} value={expiresAt} onChangeText={setExpiresAt} placeholder="YYYY-MM-DD" />

      <Text style={styles.label}>Pengingat lokal (opsional)</Text>
      <TextInput accessibilityLabel="Waktu pengingat" style={styles.input} value={reminderAt} onChangeText={setReminderAt} autoCapitalize="none" placeholder="2026-12-31T09:00:00+07:00" />
      <Text style={styles.muted}>Atur waktu pemeriksaan barang; aplikasi meminta izin notifikasi saat ada pengingat yang akan datang.</Text>

      {localError ? <Text style={styles.error}>{localError}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title={busy ? "Menyimpan..." : "Simpan barang"} onPress={save} disabled={busy || !categories.length} />
      <Button title="Batal" onPress={() => router.back()} />
    </ScrollView>
  );
}
