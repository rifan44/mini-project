import { StyleSheet } from "react-native";

export const colors = {
  background: "#F4F7FB",
  card: "#FFFFFF",
  text: "#172033",
  muted: "#62708A",
  primary: "#275DAD",
  border: "#D7E0ED",
  danger: "#B42318",
  success: "#17804A",
};

export const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    padding: 20,
    gap: 14,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 14,
    backgroundColor: colors.background,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    color: colors.text,
    fontWeight: "600",
    marginBottom: -8,
  },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  error: {
    color: colors.danger,
    lineHeight: 20,
  },
  muted: {
    color: colors.muted,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  selected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
});
