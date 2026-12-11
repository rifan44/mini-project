import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Button, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { InventoryItem } from "../../../src/api";
import { fetchCategories } from "../../../src/categorySlice";
import { fetchItem, updateItem } from "../../../src/inventorySlice";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { colors, styles } from "../../../src/ui";

export default function EditItemScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(Array.isArray(rawId) ? rawId[0] : rawId);
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((state) => state.inventory);
  const { items: categories, busy: categoriesBusy } = useAppSelector((state) => state.categories);
  const item = items.find((entry) => entry.id === id);

  useEffect(() => {
    if (Number.isSafeInteger(id) && id > 0) dispatch(fetchItem(id));
    dispatch(fetchCategories());
  }, [dispatch, id]);

  if (!item) {
    return <View style={styles.centered}><ActivityIndicator color={colors.primary} /><Text style={styles.muted}>Memuat barang...</Text></View>;
  }
  return <EditItemForm key={item.id} item={item} categories={categories} categoriesBusy={categoriesBusy} />;
}

function toInputDate(value: string | null) {
  if (!value) return "";
  return value.includes("T") ? value.slice(0, 10) : value.slice(0, 10);
}

function toInputDateTime(value: string | null) {
  if (!value) return "";
  const parsed = new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
  if (Number.isNaN(parsed.getTime())) return "";
  const local = new Date(parsed.getTime() - parsed.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const offset = -parsed.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  return `${local}${sign}${String(Math.floor(Math.abs(offset) / 60)).padStart(2, "0")}:${String(Math.abs(offset) % 60).padStart(2, "0")}`;
}

function EditItemForm({ item, categories, categoriesBusy }: {
  item: InventoryItem;
  categories: { id: number; name: string }[];
  categoriesBusy: boolean;
}) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { busy, error } = useAppSelector((state) => state.inventory);
  const [name, setName] = useState(item.name);
  const [description, setDescription] = useState(item.description || "");
  const [quantity, setQuantity] = useState(String(item.quantity));
  const [unit, setUnit] = useState(item.unit);
  const [storageLocation, setStorageLocation] = useState(item.storage_location || "");
  const [acquiredAt, setAcquiredAt] = useState(toInputDate(item.acquired_at));
  const [expiresAt, setExpiresAt] = useState(toInputDate(item.expires_at));
  const [reminderAt, setReminderAt] = useState(toInputDateTime(item.reminder_at));
  const [categoryId, setCategoryId] = useState(item.category_id);
  const [localError, setLocalError] = useState<string | null>(null);

  async function save() {
    setLocalError(null);
    const amount = Number(quantity);
    if (!name.trim() || !categoryId || !Number.isFinite(amount) || amount < 0 || !unit.trim()) {
      setLocalError("Periksa nama barang, kategori, jumlah, dan satuan.");
      return;
    }
    if ((acquiredAt && !/^\d{4}-\d{2}-\d{2}$/.test(acquiredAt)) || (expiresAt && !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt))) {
      setLocalError("Tanggal gunakan format YYYY-MM-DD.");
      return;
    }
    if (reminderAt && !Number.isFinite(Date.parse(reminderAt))) {
      setLocalError("Pengingat gunakan tanggal dan waktu ISO beserta zona waktu.");
      return;
    }
    try {
      await dispatch(updateItem({ id: item.id, data: {
        category_id: categoryId,
        name: name.trim(),
        description: description.trim() || null,
        quantity: amount,
        unit: unit.trim(),
        storage_location: storageLocation.trim() || null,
        acquired_at: acquiredAt || null,
        expires_at: expiresAt || null,
        reminder_at: reminderAt || null,
      } })).unwrap();
      router.replace({ pathname: "/detail/[id]", params: { id: String(item.id) } });
    } catch { /* Error API ditampilkan di bawah tombol. */ }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.title}>Edit barang</Text>
      <Text style={styles.label}>Nama barang</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} maxLength={150} placeholder="Nama barang" />
      <Text style={styles.label}>Kategori</Text>
      {categoriesBusy ? <ActivityIndicator color={colors.primary} /> : null}
      <View style={styles.row}>
        {categories.map((category) => (
          <Pressable key={category.id} onPress={() => setCategoryId(category.id)} style={[styles.card, categoryId === category.id ? styles.selected : null]}><Text>{category.name}</Text></Pressable>
        ))}
      </View>
      <Text style={styles.label}>Jumlah dan satuan</Text>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, minWidth: 110 }]} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" placeholder="Jumlah" />
        <TextInput style={[styles.input, { flex: 1, minWidth: 110 }]} value={unit} onChangeText={setUnit} maxLength={30} placeholder="pcs" />
      </View>
      <Text style={styles.label}>Lokasi penyimpanan</Text>
      <TextInput style={styles.input} value={storageLocation} onChangeText={setStorageLocation} maxLength={150} placeholder="Contoh: Rak kerja" />
      <Text style={styles.label}>Deskripsi</Text>
      <TextInput style={[styles.input, { minHeight: 90, textAlignVertical: "top" }]} value={description} onChangeText={setDescription} multiline maxLength={5000} placeholder="Catatan barang" />
      <Text style={styles.label}>Tanggal diperoleh</Text>
      <TextInput style={styles.input} value={acquiredAt} onChangeText={setAcquiredAt} placeholder="YYYY-MM-DD" />
      <Text style={styles.label}>Tanggal kedaluwarsa</Text>
      <TextInput style={styles.input} value={expiresAt} onChangeText={setExpiresAt} placeholder="YYYY-MM-DD" />
      <Text style={styles.label}>Pengingat lokal (opsional)</Text>
      <TextInput style={styles.input} value={reminderAt} onChangeText={setReminderAt} autoCapitalize="none" placeholder="2026-12-31T09:00:00+07:00" />
      <Text style={styles.muted}>Kosongkan untuk membatalkan pengingat.</Text>
      {localError ? <Text style={styles.error}>{localError}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title={busy ? "Menyimpan..." : "Simpan perubahan"} onPress={save} disabled={busy || !categories.length} />
      <Button title="Batal" onPress={() => router.back()} />
    </ScrollView>
  );
}
