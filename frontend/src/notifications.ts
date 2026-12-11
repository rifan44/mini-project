import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { InventoryItem } from "./api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function reminderDate(value: string) {
  const normalized = value.includes("T") ? value : value.replace(" ", "T") + "Z";
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function cancelItemReminders() {
  if (Platform.OS !== "web") {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
}

export async function syncItemReminders(items: InventoryItem[]) {
  if (Platform.OS === "web") return { permissionGranted: true, scheduled: 0 };

  const reminders = items
    .map((item) => ({ item, date: item.reminder_at ? reminderDate(item.reminder_at) : null }))
    .filter((entry): entry is { item: InventoryItem; date: Date } =>
      Boolean(entry.date && entry.date.getTime() > Date.now()),
    );

  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!reminders.length) return { permissionGranted: true, scheduled: 0 };

  let permission = await Notifications.getPermissionsAsync();
  if (permission.status !== "granted") permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== "granted") return { permissionGranted: false, scheduled: 0 };

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("inventory-reminders", {
      name: "Pengingat inventaris",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  for (const { item, date } of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pengingat barang",
        body: `Periksa ${item.name}${item.storage_location ? ` di ${item.storage_location}` : ""}.`,
        data: { itemId: item.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        ...(Platform.OS === "android" ? { channelId: "inventory-reminders" } : {}),
      },
    });
  }
  return { permissionGranted: true, scheduled: reminders.length };
}
