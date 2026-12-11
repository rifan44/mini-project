import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Button,
  Image,
  Platform,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { File as ExpoFile } from "expo-file-system";
import { api, type PhotoResponse } from "./api";
import { useAppSelector } from "./store";
import { colors, styles } from "./ui";

type PhotoPanelProps = {
  itemId: number;
  onBusy?: (busy: boolean) => void;
};

export default function PhotoPanel({ itemId, onBusy }: PhotoPanelProps) {
  const token = useAppSelector((state) => state.auth.token);
  const [serverUri, setServerUri] = useState<string | null>(null);
  const [pendingAsset, setPendingAsset] =
    useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const refreshServerPhoto = useCallback(async () => {
    if (!token) return;
    try {
      const result = await api<PhotoResponse>(
        "/api/items/" + itemId + "/photo",
        "GET",
        undefined,
        token,
      );
      setServerUri(result.uri);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal memuat foto.");
    } finally {
      setLoading(false);
    }
  }, [itemId, token]);

  useEffect(() => {
    let active = true;
    api<PhotoResponse>(
      "/api/items/" + itemId + "/photo",
      "GET",
      undefined,
      token,
    )
      .then((result) => {
        if (active) {
          setServerUri(result.uri);
          setError(null);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Gagal memuat foto.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [itemId, token]);

  async function chooseFromGallery() {
    setError(null);
    setMessage(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.7,
      });
      if (result.canceled) {
        setMessage("Pemilihan foto dibatalkan.");
        return;
      }
      const asset = result.assets?.[0];
      if (!asset) {
        setError("Foto tidak ditemukan pada hasil pemilihan.");
        return;
      }
      setPendingAsset(asset);
      setMessage("Pratinjau lokal. Tekan Upload Foto agar tersimpan di server.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Galeri tidak dapat dibuka.");
    }
  }

  async function takePhoto() {
    setError(null);
    setMessage(null);
    if (Platform.OS === "web") {
      setError("Uji kamera pada perangkat Android/iOS. Gunakan galeri pada browser.");
      return;
    }
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError("Izin kamera ditolak. Aktifkan izin kamera di pengaturan perangkat.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.7,
      });
      if (result.canceled) {
        setMessage("Pengambilan foto dibatalkan.");
        return;
      }
      const asset = result.assets?.[0];
      if (!asset) {
        setError("Foto tidak ditemukan pada hasil kamera.");
        return;
      }
      setPendingAsset(asset);
      setMessage("Pratinjau lokal. Tekan Upload Foto agar tersimpan di server.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Kamera tidak dapat dibuka.");
    }
  }

  async function uploadPhoto() {
    if (!pendingAsset || !token) return;
    setError(null);
    setMessage(null);
    if (pendingAsset.fileSize && pendingAsset.fileSize > 5 * 1024 * 1024) {
      setError("Ukuran foto melebihi batas 5 MB.");
      return;
    }

    const uri = pendingAsset.uri;
    const name = pendingAsset.fileName || uri.split("/").pop() || "inventory-photo.jpg";
    const extension = name.split(".").pop()?.toLowerCase();
    const mime =
      pendingAsset.mimeType ||
      (extension === "png" ? "image/png" : "image/jpeg");
    if (mime !== "image/jpeg" && mime !== "image/png") {
      setError("Pilih foto JPEG atau PNG. Format HEIC/AVIF belum diterima server.");
      return;
    }

    const form = new FormData();
    try {
      if (Platform.OS === "web") {
        const localFile = await fetch(uri);
        const blob = await localFile.blob();
        (form as FormData).append("photo", blob, name);
      } else {
        const localFile = new ExpoFile(uri);
        (form as FormData).append("photo", localFile, name);
      }

      setBusy(true);
      onBusy?.(true);
      await api<{ message: string; photo_name: string }>(
      "/api/items/" + itemId + "/photo",
        "POST",
        form,
        token,
      );
      setPendingAsset(null);
      setMessage("Foto barang berhasil diunggah.");
      await refreshServerPhoto();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload foto gagal.");
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }

  async function removePhoto() {
    if (!token) return;
    setError(null);
    setMessage(null);
    setBusy(true);
    onBusy?.(true);
    try {
      await api<{ message: string }>(
        "/api/items/" + itemId + "/photo",
        "DELETE",
        undefined,
        token,
      );
      setPendingAsset(null);
      setServerUri(null);
      setConfirmRemove(false);
      setMessage("Foto barang dihapus. Data barang tetap tersimpan.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal menghapus foto.");
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }

  const visibleUri = pendingAsset?.uri || serverUri;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Foto barang</Text>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {visibleUri ? (
        <Image
          accessibilityLabel={pendingAsset ? "Pratinjau foto lokal" : "Foto lampiran tersimpan"}
          source={{ uri: visibleUri }}
          resizeMode="contain"
          style={{
            width: "100%",
            height: 240,
            borderRadius: 12,
            backgroundColor: "#E9EEF5",
          }}
        />
      ) : !loading ? (
        <Text style={styles.muted}>Belum ada foto lampiran.</Text>
      ) : null}
      {pendingAsset ? (
        <Text style={styles.muted}>Pratinjau lokal — belum tersimpan di server.</Text>
      ) : null}
      <View style={styles.row}>
        <Button
          title="Galeri"
          onPress={chooseFromGallery}
          disabled={busy || loading}
        />
        <Button
          title="Ambil foto"
          onPress={takePhoto}
          disabled={busy || loading || Platform.OS === "web"}
        />
        {pendingAsset ? (
          <>
            <Button
              title={busy ? "Mengunggah..." : "Upload foto"}
              onPress={uploadPhoto}
              disabled={busy}
            />
            <Button
              title="Batal preview"
              onPress={() => {
                setPendingAsset(null);
                setMessage("Preview dibatalkan; foto server tidak berubah.");
              }}
              disabled={busy}
            />
          </>
        ) : null}
        {serverUri && !pendingAsset && !confirmRemove ? (
          <Button
            title="Hapus foto"
            color={colors.danger}
            onPress={() => setConfirmRemove(true)}
            disabled={busy}
          />
        ) : null}
      </View>
      {confirmRemove ? (
        <View style={styles.row}>
          <Text style={styles.error}>Hapus foto barang?</Text>
          <Button title="Ya, hapus" color={colors.danger} onPress={removePhoto} disabled={busy} />
          <Button title="Batal" onPress={() => setConfirmRemove(false)} disabled={busy} />
        </View>
      ) : null}
      {message ? <Text style={styles.muted}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
