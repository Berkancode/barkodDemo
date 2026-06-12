import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ProductCard } from '@/components/product-card';
import { ProductDetailModal } from '@/components/product-detail-modal';
import { EditProductModal } from '@/components/edit-product-modal';
import { getAllProducts, searchProducts, Product } from '@/services/database';
import { useTheme } from '@/hooks/use-theme';

export default function ProductsScreen() {
  const theme = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    try {
      const data = searchQuery.trim()
        ? await searchProducts(searchQuery.trim())
        : await getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts])
  );

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    try {
      const data = query.trim()
        ? await searchProducts(query.trim())
        : await getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error('Search error:', error);
    }
  }, []);

  const handleProductPress = useCallback((product: Product) => {
    setSelectedProduct(product);
    setDetailModalVisible(true);
  }, []);

  const handleDetailModalClose = useCallback(() => {
    setDetailModalVisible(false);
    setSelectedProduct(null);
  }, []);

  const handleEditModalClose = useCallback(() => {
    setEditModalVisible(false);
    setSelectedProduct(null);
  }, []);

  const handleEditTriggered = useCallback((product: Product) => {
    setSelectedProduct(product);
    setEditModalVisible(true);
  }, []);

  const handleSavedOrUpdated = useCallback(() => {
    loadProducts();
  }, [loadProducts]);

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <ThemedText style={styles.emptyIcon}>📦</ThemedText>
      <ThemedText style={[styles.emptyTitle, { color: theme.text }]}>
        {searchQuery ? 'Sonuç Bulunamadı' : 'Henüz Ürün Yok'}
      </ThemedText>
      <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
        {searchQuery
          ? 'Farklı bir arama terimi deneyin.'
          : '"Ürün Ekle" sekmesinden yeni ürün ekleyebilirsiniz.'}
      </ThemedText>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText style={[styles.title, { color: theme.text }]}>Ürünler</ThemedText>
        <ThemedText style={[styles.countText, { color: theme.textSecondary }]}>
          {products.length} ürün
        </ThemedText>
      </View>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={[
            styles.searchInput,
            {
              backgroundColor: theme.inputBg,
              borderColor: theme.inputBorder,
              color: theme.text,
            },
          ]}
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder="🔍 Ürün adı, barkod veya depo ara..."
          placeholderTextColor={theme.textSecondary}
        />
      </View>

      {/* Product list */}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={handleProductPress} />
        )}
        ListEmptyComponent={loading ? null : renderEmptyState}
        contentContainerStyle={products.length === 0 ? styles.emptyList : styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Detail modal */}
      <ProductDetailModal
        visible={detailModalVisible}
        product={selectedProduct}
        onClose={handleDetailModalClose}
        onDeleted={handleSavedOrUpdated}
        onUpdated={handleSavedOrUpdated}
        onEdit={handleEditTriggered}
      />

      {/* Edit modal */}
      <EditProductModal
        visible={editModalVisible}
        product={selectedProduct}
        onClose={handleEditModalClose}
        onSaved={handleSavedOrUpdated}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  title: { fontSize: 30, fontWeight: '800' },
  countText: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  searchContainer: { paddingHorizontal: 20, paddingBottom: 12 },
  searchInput: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '500',
  },
  listContent: { paddingTop: 4, paddingBottom: 100 },
  emptyList: { flexGrow: 1 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
