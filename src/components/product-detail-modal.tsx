import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { Product, deleteProduct, updateProduct } from '@/services/database';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

interface ProductDetailModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onEdit?: (product: Product) => void;
  onDeleted?: () => void;
  onUpdated?: () => void;
}

export function ProductDetailModal({
  visible,
  product,
  onClose,
  onEdit,
  onDeleted,
  onUpdated,
}: ProductDetailModalProps) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Local state to keep track of changes immediately
  const [localProduct, setLocalProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (product) {
      setLocalProduct(product);
    }
  }, [product]);

  const onShow = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 65,
        friction: 9,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  const handleClose = useCallback(() => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  }, [scaleAnim, opacityAnim, onClose]);

  const handleDelete = useCallback(() => {
    if (!localProduct) return;
    Alert.alert(
      'Ürünü Sil',
      `"${localProduct.name}" ürününü silmek istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            await deleteProduct(localProduct.id);
            handleClose();
            onDeleted?.();
          },
        },
      ]
    );
  }, [localProduct, handleClose, onDeleted]);

  const handleSell = useCallback(async () => {
    if (!localProduct) return;
    if (localProduct.stockQuantity <= 0) {
      Alert.alert('Stok Yetersiz', 'Stokta satılacak ürün kalmadı.');
      return;
    }

    const newStock = localProduct.stockQuantity - 1;
    try {
      await updateProduct(localProduct.id, { stockQuantity: newStock });
      setLocalProduct((prev) => (prev ? { ...prev, stockQuantity: newStock } : null));
      onUpdated?.();
    } catch (error) {
      Alert.alert('Hata', 'Stok güncellenemedi.');
      console.error(error);
    }
  }, [localProduct, onUpdated]);

  if (!localProduct) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onShow={onShow}
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity style={styles.backdropTouch} onPress={handleClose} activeOpacity={1} />
        <Animated.View
          style={[
            styles.modalContainer,
            {
              backgroundColor: theme.card,
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={[styles.iconCircle, { backgroundColor: theme.primaryLight }]}>
                <ThemedText style={styles.iconEmoji}>📦</ThemedText>
              </View>
              <ThemedText style={[styles.modalTitle, { color: theme.text }]}>
                {localProduct.name}
              </ThemedText>
            </View>

            {/* Info rows */}
            <View style={styles.infoSection}>
              <InfoRow
                label="Barkod"
                value={localProduct.barcode}
                icon="🔖"
                theme={theme}
              />
              <InfoRow
                label="Geliş Fiyatı"
                value={`₺${localProduct.purchasePrice.toFixed(2)}`}
                icon="💰"
                theme={theme}
                valueColor={theme.primary}
                isBold
              />
              <InfoRow
                label="Stok Adedi"
                value={`${localProduct.stockQuantity} adet`}
                icon="📊"
                theme={theme}
                valueColor={localProduct.stockQuantity > 0 ? theme.success : theme.danger}
                isBold
              />
              <InfoRow
                label="Depo / Konum"
                value={localProduct.warehouse || 'Belirtilmemiş'}
                icon="🏭"
                theme={theme}
              />
              <InfoRow
                label="Eklenme Tarihi"
                value={formatDate(localProduct.createdAt)}
                icon="📅"
                theme={theme}
              />
            </View>

            {/* Sell Button */}
            <TouchableOpacity
              style={[
                styles.sellButton,
                { backgroundColor: localProduct.stockQuantity > 0 ? theme.success : theme.cardBorder },
              ]}
              onPress={handleSell}
              disabled={localProduct.stockQuantity <= 0}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.sellButtonText}>
                🛒 Satış Yap (-1 Adet)
              </ThemedText>
            </TouchableOpacity>

            {/* Action buttons */}
            <View style={styles.actions}>
              {onEdit && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.primary }]}
                  onPress={() => {
                    handleClose();
                    // Small delay to allow detail modal to close before edit opens
                    setTimeout(() => {
                      onEdit(localProduct);
                    }, 200);
                  }}
                  activeOpacity={0.8}
                >
                  <ThemedText style={styles.actionButtonText}>✏️ Düzenle</ThemedText>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.danger }]}
                onPress={handleDelete}
                activeOpacity={0.8}
              >
                <ThemedText style={styles.actionButtonText}>🗑️ Sil</ThemedText>
              </TouchableOpacity>
            </View>

            {/* Close button */}
            <TouchableOpacity
              style={[styles.closeButton, { borderColor: theme.cardBorder }]}
              onPress={handleClose}
              activeOpacity={0.7}
            >
              <ThemedText style={[styles.closeButtonText, { color: theme.textSecondary }]}>
                Kapat
              </ThemedText>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

function InfoRow({
  label,
  value,
  icon,
  theme,
  valueColor,
  isBold,
}: {
  label: string;
  value: string;
  icon: string;
  theme: ReturnType<typeof useTheme>;
  valueColor?: string;
  isBold?: boolean;
}) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: theme.cardBorder }]}>
      <ThemedText style={styles.infoIcon}>{icon}</ThemedText>
      <View style={styles.infoContent}>
        <ThemedText style={[styles.infoLabel, { color: theme.textSecondary }]}>{label}</ThemedText>
        <ThemedText
          style={[
            styles.infoValue,
            valueColor ? { color: valueColor } : { color: theme.text },
            isBold && { fontWeight: '800' },
          ]}
          numberOfLines={1}
        >
          {value}
        </ThemedText>
      </View>
    </View>
  );
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdropTouch: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    width: '88%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    maxHeight: '90%',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconEmoji: {
    fontSize: 28,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  infoSection: {
    gap: 0,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  infoIcon: {
    fontSize: 20,
    width: 28,
    textAlign: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  sellButton: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  closeButton: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  closeButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
