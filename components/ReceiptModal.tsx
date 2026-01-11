import { darkColors, lightColors } from "@/context/ThemeContext";
import * as Sharing from "expo-sharing";
import React, { useRef } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ViewShot from "react-native-view-shot";
import Receipt, { TransactionData } from "./Receipt";

interface ReceiptModalProps {
  visible: boolean;
  onClose: () => void;
  transaction: TransactionData | null;
  isDark?: boolean;
}

const ReceiptModal = ({
  visible,
  onClose,
  transaction,
  isDark = false,
}: ReceiptModalProps) => {
  const viewShotRef = useRef<ViewShot>(null);
  const colors = isDark ? darkColors : lightColors;

  const handleShare = async () => {
    if (!viewShotRef.current) return;

    try {
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert("Error", "Sharing is not available on this device");
        return;
      }

      // Capture the receipt as an image
      const uri = await viewShotRef.current.capture?.();
      if (!uri) {
        Alert.alert("Error", "Failed to capture receipt");
        return;
      }

      // Share the image
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Share Receipt",
        UTI: "public.png",
      });
    } catch (error) {
      console.log("Share error:", error);
      Alert.alert("Error", "Failed to share receipt");
    }
  };

  if (!transaction) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: "rgba(0,0,0,0.7)" }]}>
        <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              🧾 Transaction Receipt
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Receipt Content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <ViewShot
              ref={viewShotRef}
              options={{
                format: "png",
                quality: 1,
                result: "tmpfile",
              }}
            >
              <Receipt transaction={transaction} isDark={false} />
            </ViewShot>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.shareButton, { backgroundColor: colors.gold }]}
              onPress={handleShare}
            >
              <Text style={styles.shareButtonIcon}>📤</Text>
              <Text style={[styles.shareButtonText, { color: colors.primary }]}>
                Share Receipt
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.closeModalButton,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
              onPress={onClose}
            >
              <Text
                style={[styles.closeModalButtonText, { color: colors.text }]}
              >
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxHeight: "90%",
    borderRadius: 25,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 18,
    color: "#666",
  },
  scrollView: {
    maxHeight: 500,
  },
  scrollContent: {
    padding: 20,
  },
  actionButtons: {
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 15,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  shareButtonIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  closeModalButton: {
    paddingVertical: 14,
    borderRadius: 15,
    alignItems: "center",
    borderWidth: 1,
  },
  closeModalButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default ReceiptModal;
