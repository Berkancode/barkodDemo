import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { Product } from '@/services/database';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

interface ProductCardProps {
  product: Product;
  onPress?: (product: Product) => void;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress?.(product)}
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.cardBorder,
        },
      ]}
    >
      <View style={styles.header}>
        <ThemedText style={styles.productName} numberOfLines={1}>
          {product.name}
        </ThemedText>
        <View style={[styles.stockBadge, {
          backgroundColor: product.stockQuantity > 0 ? theme.successLight : theme.dangerLight,
        }]}>
          <ThemedText style={[styles.stockText, {
            color: product.stockQuantity > 0 ? theme.success : theme.danger,
          }]}>
            {product.stockQuantity} adet
          </ThemedText>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <ThemedText style={[styles.label, { color: theme.textSecondary }]}>Barkod</ThemedText>
          <ThemedText style={styles.value} numberOfLines={1}>{product.barcode}</ThemedText>
        </View>
        <View style={styles.infoItem}>
          <ThemedText style={[styles.label, { color: theme.textSecondary }]}>Geliş Fiyatı</ThemedText>
          <ThemedText style={[styles.priceValue, { color: theme.primary }]}>
            ₺{product.purchasePrice.toFixed(2)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.warehouseContainer}>
          <ThemedText style={[styles.warehouseIcon]}>📦</ThemedText>
          <ThemedText style={[styles.warehouseText, { color: theme.textSecondary }]} numberOfLines={1}>
            {product.warehouse || 'Belirtilmemiş'}
          </ThemedText>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  productName: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  warehouseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  warehouseIcon: {
    fontSize: 14,
  },
  warehouseText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
