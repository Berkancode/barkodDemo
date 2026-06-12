import { useRef, useEffect, useCallback, useState } from 'react';
import { Animated, Easing, StyleSheet, TouchableOpacity, View, Alert } from 'react-native';
import { useRouter } from 'expo-router';

import { Product, updateProduct } from '@/services/database';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

interface ScanResultOverlayProps {
  product: Product | null;
  notFound: boolean;
  barcode: string;
  onDismiss: () => void;
}

export function ScanResultOverlay({
  product,
  notFound,
  barcode,
  onDismiss,
}: ScanResultOverlayProps) {
  const theme = useTheme();
  const router = useRouter();
  const slideAnim = useRef(new Animated.Value(300)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Local state to track updates (e.g. fast selling)
  const [localProduct, setLocalProduct] = useState<Product | null>(null);

  useEffect(() => {
    setLocalProduct(product);
  }, [product]);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 10,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
    ]).start();
  }, [slideAnim, opacityAnim]);

  const handleDismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  }, [slideAnim, opacityAnim, onDismiss]);

  const handleAddProduct = useCallback(() => {
    handleDismiss();
    setTimeout(() => {
      router.push({ pathname: '/add-product', params: { barcode } });
    }, 250);
  }, [barcode, handleDismiss, router]);

  const handleSellOne = useCallback(async () => {
    if (!localProduct) return;
    if (localProduct.stockQuantity <= 0) {
      Alert.alert('Stok Yetersiz', 'Stokta satılacak ürün kalmadı.');
      return;
    }

    const newStock = localProduct.stockQuantity - 1;
    try {
      await updateProduct(localProduct.id, { stockQuantity: newStock });
      setLocalProduct((prev) => (prev ? { ...prev, stockQuantity: newStock } : null));
    } catch (error) {
      Alert.alert('Hata', 'Stok güncellenemedi.');
      console.error(error);
    }
  }, [localProduct]);

  if (localProduct) {
    return (
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ translateY: slideAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={[styles.statusBar, { backgroundColor: theme.success }]} />
          <View style={styles.content}>
            <View style={styles.headerRow}>
              <ThemedText style={[styles.productName, { color: theme.text }]}>
                {localProduct.name}
              </ThemedText>
              <TouchableOpacity onPress={handleDismiss} hitSlop={12}>
                <ThemedText style={{ fontSize: 20, color: theme.textSecondary }}>✕</ThemedText>
              </TouchableOpacity>
            </View>

            <View style={styles.priceContainer}>
              <ThemedText style={[styles.priceLabel, { color: theme.textSecondary }]}>
                Geliş Fiyatı
              </ThemedText>
              <ThemedText style={[styles.priceValue, { color: theme.primary }]}>
                ₺{localProduct.purchasePrice.toFixed(2)}
              </ThemedText>
            </View>

            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                  Stok
                </ThemedText>
                <ThemedText
                  style={[
                    styles.detailValue,
                    { color: localProduct.stockQuantity > 0 ? theme.success : theme.danger },
                  ]}
                >
                  {localProduct.stockQuantity} adet
                </ThemedText>
              </View>
              <View style={styles.detailDivider} />
              <View style={styles.detailItem}>
                <ThemedText style={[styles.detailLabel, { color: theme.textSecondary }]}>
                  Depo
                </ThemedText>
                <ThemedText style={[styles.detailValue, { color: theme.text }]} numberOfLines={1}>
                  {localProduct.warehouse || '—'}
                </ThemedText>
              </View>
            </View>

            <ThemedText style={[styles.barcodeText, { color: theme.textSecondary }]}>
              {localProduct.barcode}
            </ThemedText>

            {/* Quick action buttons */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[
                  styles.sellButton,
                  { backgroundColor: localProduct.stockQuantity > 0 ? theme.success : theme.cardBorder },
                ]}
                onPress={handleSellOne}
                disabled={localProduct.stockQuantity <= 0}
                activeOpacity={0.8}
              >
                <ThemedText style={styles.sellButtonText}>
                  🛒 Hızlı Satış (-1 Adet)
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  }

  if (notFound) {
    return (
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ translateY: slideAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={[styles.statusBar, { backgroundColor: theme.warning }]} />
          <View style={styles.content}>
            <View style={styles.headerRow}>
              <ThemedText style={[styles.notFoundTitle, { color: theme.text }]}>
                Ürün Bulunamadı
              </ThemedText>
              <TouchableOpacity onPress={handleDismiss} hitSlop={12}>
                <ThemedText style={{ fontSize: 20, color: theme.textSecondary }}>✕</ThemedText>
              </TouchableOpacity>
            </View>

            <ThemedText style={[styles.barcodeText, { color: theme.textSecondary }]}>
              Barkod: {barcode}
            </ThemedText>

            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: theme.primary }]}
              onPress={handleAddProduct}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.addButtonText}>
                ➕ Bu Barkodla Ürün Kaydet
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 40,
    left: 16,
    right: 16,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  statusBar: {
    height: 4,
  },
  content: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productName: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  priceContainer: {
    marginBottom: 16,
  },
  priceLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 32,
    fontWeight: '800',
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(128,128,128,0.2)',
    marginHorizontal: 16,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  barcodeText: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 12,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  addButton: {
    marginTop: 14,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  actionsRow: {
    marginTop: 8,
  },
  sellButton: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
