import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import { Product, updateProduct } from '@/services/database';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

interface EditProductModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}

export function EditProductModal({
  visible,
  product,
  onClose,
  onSaved,
}: EditProductModalProps) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [warehouse, setWarehouse] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setPrice(product.purchasePrice.toString());
      setStock(product.stockQuantity.toString());
      setWarehouse(product.warehouse || '');
    }
  }, [product, visible]);

  const handleSave = useCallback(async () => {
    if (!product) return;
    if (!name.trim()) {
      Alert.alert('Hata', 'Lütfen ürün adını girin.');
      return;
    }
    if (!price.trim() || isNaN(parseFloat(price))) {
      Alert.alert('Hata', 'Lütfen geçerli bir fiyat girin.');
      return;
    }
    if (!stock.trim() || isNaN(parseInt(stock, 10))) {
      Alert.alert('Hata', 'Lütfen geçerli bir stok adedi girin.');
      return;
    }

    setSaving(true);
    try {
      await updateProduct(product.id, {
        name: name.trim(),
        purchasePrice: parseFloat(price),
        stockQuantity: parseInt(stock, 10),
        warehouse: warehouse.trim(),
      });
      setSaving(false);
      onSaved();
      onClose();
    } catch (error) {
      setSaving(false);
      Alert.alert('Hata', 'Ürün güncellenemedi.');
      console.error(error);
    }
  }, [product, name, price, stock, warehouse, onSaved, onClose]);

  if (!product) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.backdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <View style={[styles.modalContainer, { backgroundColor: theme.card }]}>
              {/* Header */}
              <View style={styles.modalHeader}>
                <ThemedText style={[styles.modalTitle, { color: theme.text }]}>
                  Ürünü Düzenle
                </ThemedText>
                <ThemedText style={[styles.barcodeText, { color: theme.textSecondary }]}>
                  Barkod: {product.barcode}
                </ThemedText>
              </View>

              {/* Form */}
              <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.form}>
                  <View style={styles.inputGroup}>
                    <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>
                      Ürün Adı *
                    </ThemedText>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBg,
                          borderColor: theme.inputBorder,
                          color: theme.text,
                        },
                      ]}
                      value={name}
                      onChangeText={setName}
                      placeholder="Ürün adını girin"
                      placeholderTextColor={theme.textSecondary}
                    />
                  </View>

                  <View style={styles.inputRow}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                      <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>
                        Geliş Fiyatı (₺) *
                      </ThemedText>
                      <TextInput
                        style={[
                          styles.input,
                          {
                            backgroundColor: theme.inputBg,
                            borderColor: theme.inputBorder,
                            color: theme.text,
                          },
                        ]}
                        value={price}
                        onChangeText={setPrice}
                        placeholder="0.00"
                        placeholderTextColor={theme.textSecondary}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                      <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>
                        Stok Adedi *
                      </ThemedText>
                      <TextInput
                        style={[
                          styles.input,
                          {
                            backgroundColor: theme.inputBg,
                            borderColor: theme.inputBorder,
                            color: theme.text,
                          },
                        ]}
                        value={stock}
                        onChangeText={setStock}
                        placeholder="0"
                        placeholderTextColor={theme.textSecondary}
                        keyboardType="number-pad"
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>
                      Depo / Konum
                    </ThemedText>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.inputBg,
                          borderColor: theme.inputBorder,
                          color: theme.text,
                        },
                      ]}
                      value={warehouse}
                      onChangeText={setWarehouse}
                      placeholder="Örn: Ana Depo, Raf A3"
                      placeholderTextColor={theme.textSecondary}
                    />
                  </View>
                </View>
              </ScrollView>

              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.primary }]}
                  onPress={handleSave}
                  disabled={saving}
                  activeOpacity={0.8}
                >
                  <ThemedText style={styles.actionButtonText}>
                    {saving ? 'Kaydediliyor...' : '💾 Kaydet'}
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.cancelButton, { borderColor: theme.cardBorder }]}
                  onPress={onClose}
                  activeOpacity={0.7}
                >
                  <ThemedText style={[styles.cancelButtonText, { color: theme.textSecondary }]}>
                    İptal
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardView: {
    width: '90%',
    maxWidth: 400,
    justifyContent: 'center',
  },
  modalContainer: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    maxHeight: '85%',
  },
  modalHeader: {
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  barcodeText: {
    fontSize: 13,
    fontFamily: 'monospace',
  },
  formScroll: {
    marginBottom: 20,
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
