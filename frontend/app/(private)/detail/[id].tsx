import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Pressable, ScrollView, Text, View } from "react-native";
import PhotoPanel from "../../../src/PhotoPanel";
import { deleteItem, fetchItem } from "../../../src/inventorySlice";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { colors, styles } from "../../../src/ui";
import type { InventoryItem } from "../../../src/api";

function dateLabel(value: string | null, withTime = false) {
  if (!value) return "Belum diatur";
  const normalized = value.includes("T") ? value : value.replace(" ", "T") + (withTime ? "Z" : "");
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleString("id-ID", { dateStyle: "full", ...(withTime ? { timeStyle: "short" as const } : {}) });
}

export default function ItemDetailScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(Array.isArray(rawId) ? rawId[0] : rawId);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { items, busy, error } = useAppSelector((state) => state.inventory);
  const item = items.find((entry) => entry.id === id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    if (Number.isSafeInteger(id) && id > 0) dispatch(fetchItem(id));
  }, [dispatch, id]);

  async function removeItem() {
    try {
      await dispatch(deleteItem(id)).unwrap();
      router.replace("/");
    } catch { setConfirmDelete(false); }
  }

  if (!item) {
    return (
      <View style={styles.centered}>
        <Text>{busy ? "Memuat barang..." : error || "Barang tidak ditemukan."}</Text>
        <Button title="Kembali ke inventaris" onPress={() => router.replace("/")} />
      </View>
    );
  }

  return <ItemDetails item={item} busy={busy} photoBusy={photoBusy} setPhotoBusy={setPhotoBusy} confirmDelete={confirmDelete} setConfirmDelete={setConfirmDelete} removeItem={removeItem} />;
}

function ItemDetails({
  item, busy, photoBusy, setPhotoBusy, confirmDelete, setConfirmDelete, removeItem,
}: {
  item: InventoryItem;
  busy: boolean;
  photoBusy: boolean;
  setPhotoBusy: (value: boolean) => void;
  confirmDelete: boolean;
  setConfirmDelete: (value: boolean) => void;
  removeItem: () => void;
}) {
  const router = useRouter();
  const error = useAppSelector((state) => state.inventory.error);
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.row}>
        <Button title="Kembali" onPress={() => router.back()} />
        <Button title="Edit" disabled={busy || photoBusy} onPress={() => router.push({ pathname: "/edit/[id]", params: { id: String(item.id) } })} />
        <Button title="Hapus" color={colors.danger} disabled={busy || photoBusy} onPress={() => setConfirmDelete(true)} />
      </View>
      <Text style={styles.title}>{item.name}</Text>
      <View style={styles.card}>
        <Text style={styles.muted}>Kategori: {item.category_name || "—"}</Text>
        <Text style={styles.muted}>Jumlah: {item.quantity} {item.unit}</Text>
        <Text style={styles.muted}>Lokasi: {item.storage_location || "Belum diatur"}</Text>
        <Text style={styles.muted}>Diperoleh: {dateLabel(item.acquired_at)}</Text>
        <Text style={styles.muted}>Kedaluwarsa: {dateLabel(item.expires_at)}</Text>
        <Text style={styles.muted}>Pengingat: {dateLabel(item.reminder_at, true)}</Text>
        <Text style={styles.label}>Deskripsi</Text>
        <Text style={styles.subtitle}>{item.description || "Tidak ada catatan."}</Text>
      </View>
      <PhotoPanel itemId={item.id} onBusy={setPhotoBusy} />
      {confirmDelete ? (
        <View style={styles.card}>
          <Text style={styles.error}>Hapus barang dan foto lampirannya secara permanen?</Text>
          <View style={styles.row}>
            <Button title={busy ? "Menghapus..." : "Ya, hapus"} color={colors.danger} disabled={busy || photoBusy} onPress={removeItem} />
            <Pressable onPress={() => setConfirmDelete(false)}><Text style={styles.muted}>Batal</Text></Pressable>
          </View>
        </View>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}
