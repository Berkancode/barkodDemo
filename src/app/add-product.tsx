import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { addProduct, getProductByBarcode } from '@/services/database';
import { useTheme } from '@/hooks/use-theme';

export default function AddProductScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ barcode?: string }>();
  const [permission, requestPermission] = useCameraPermissions();

  const [barcode, setBarcode] = useState(params.barcode || '');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [warehouse, setWarehouse] = useState('');
  const [showCamera, setShowCamera] = useState(!params.barcode);
  const [saving, setSaving] = useState(false);
  const [barcodeScanned, setBarcodeScanned] = useState(!!params.barcode);

  const lastScannedRef = useRef('');
  const successAnim = useRef(new Animated.Value(0)).current;
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (params.barcode) {
      setBarcode(params.barcode);
      setBarcodeScanned(true);
      setShowCamera(false);
    }
  }, [params.barcode]);

  const handleBarcodeScanned = useCallback(async (result: BarcodeScanningResult) => {
    const { data } = result;
    if (data === lastScannedRef.current) return;
    lastScannedRef.current = data;

    const existing = await getProductByBarcode(data);
    if (existing) {
      Alert.alert('Ürün Zaten Kayıtlı', `"${existing.name}" barkod numarası ile zaten kayıtlı.`, [{ text: 'Tamam' }]);
      lastScannedRef.current = '';
      return;
    }

    setBarcode(data);
    setBarcodeScanned(true);
    setShowCamera(false);
  }, []);

  const resetForm = useCallback(() => {
    setBarcode('');
    setName('');
    setPrice('');
    setStock('');
    setWarehouse('');
    setBarcodeScanned(false);
    setShowCamera(true);
    lastScannedRef.current = '';
    setSaving(false);
  }, []);

  const handleSave = useCallback(async () => {
    if (!barcode.trim()) { Alert.alert('Hata', 'Lütfen barkod tarayın veya girin.'); return; }
    if (!name.trim()) { Alert.alert('Hata', 'Lütfen ürün adını girin.'); return; }
    if (!price.trim() || isNaN(parseFloat(price))) { Alert.alert('Hata', 'Lütfen geçerli bir fiyat girin.'); return; }
    if (!stock.trim() || isNaN(parseInt(stock, 10))) { Alert.alert('Hata', 'Lütfen geçerli bir stok adedi girin.'); return; }

    setSaving(true);
    try {
      await addProduct({
        barcode: barcode.trim(),
        name: name.trim(),
        purchasePrice: parseFloat(price),
        stockQuantity: parseInt(stock, 10),
        warehouse: warehouse.trim(),
      });

      setShowSuccess(true);
      Animated.sequence([
        Animated.timing(successAnim, { toValue: 1, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.back(1.5)) }),
        Animated.delay(1200),
        Animated.timing(successAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start(() => {
        setShowSuccess(false);
        resetForm();
      });
    } catch (error: unknown) {
      setSaving(false);
      const message = error instanceof Error ? error.message : 'Bilinmeyen hata';
      Alert.alert('Hata', message.includes('UNIQUE') ? 'Bu barkod numarası zaten kayıtlı.' : `Ürün kaydedilemedi: ${message}`);
    }
  }, [barcode, name, price, stock, warehouse, successAnim, resetForm]);

  const renderCameraSection = () => {
    if (!showCamera) {
      return (
        <View style={[styles.barcodeDisplay, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}>
          <View style={styles.barcodeInfo}>
            <ThemedText style={styles.barcodeIcon}>✅</ThemedText>
            <View style={{ flex: 1 }}>
              <ThemedText style={[styles.barcodeLabel, { color: theme.textSecondary }]}>Barkod Numarası</ThemedText>
              <ThemedText style={[styles.barcodeValue, { color: theme.text }]}>{barcode}</ThemedText>
            </View>
          </View>
          <TouchableOpacity style={[styles.rescanButton, { backgroundColor: theme.primaryLight }]} onPress={resetForm} activeOpacity={0.7}>
            <ThemedText style={[styles.rescanText, { color: theme.primary }]}>Yeniden Tara</ThemedText>
          </TouchableOpacity>
        </View>
      );
    }

    if (!permission?.granted) {
      return (
        <View style={[styles.cameraPlaceholder, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}>
          <ThemedText style={{ fontSize: 36 }}>📷</ThemedText>
          <ThemedText style={[{ fontSize: 14, fontWeight: '500' }, { color: theme.textSecondary }]}>Kamera izni gerekli</ThemedText>
          <TouchableOpacity style={[styles.grantButton, { backgroundColor: theme.primary }]} onPress={requestPermission}>
            <ThemedText style={styles.grantButtonText}>İzin Ver</ThemedText>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.cameraContainer, { borderColor: theme.cardBorder }]}>
        <CameraView
          style={styles.miniCamera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'] }}
          onBarcodeScanned={barcodeScanned ? undefined : handleBarcodeScanned}
        />
        <View style={styles.cameraScanHint}>
          <ThemedText style={styles.cameraScanHintText}>Barkodu kameraya gösterin</ThemedText>
        </View>
      </View>
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView style={[styles.container, { backgroundColor: theme.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <ThemedText style={[styles.title, { color: theme.text }]}>Ürün Ekle</ThemedText>
            <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>Barkod okutarak yeni ürün kaydedin</ThemedText>
          </View>

          {renderCameraSection()}

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>Ürün Adı *</ThemedText>
              <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]} value={name} onChangeText={setName} placeholder="Ürün adını girin" placeholderTextColor={theme.textSecondary} />
            </View>
            <View style={styles.inputRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>Geliş Fiyatı (₺) *</ThemedText>
                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]} value={price} onChangeText={setPrice} placeholder="0.00" placeholderTextColor={theme.textSecondary} keyboardType="decimal-pad" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>Stok Adedi *</ThemedText>
                <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]} value={stock} onChangeText={setStock} placeholder="0" placeholderTextColor={theme.textSecondary} keyboardType="number-pad" />
              </View>
            </View>
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: theme.textSecondary }]}>Depo / Konum</ThemedText>
              <TextInput style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]} value={warehouse} onChangeText={setWarehouse} placeholder="Örn: Ana Depo, Raf A3" placeholderTextColor={theme.textSecondary} />
            </View>
          </View>

          <TouchableOpacity style={[styles.saveButton, { backgroundColor: theme.primary }, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving} activeOpacity={0.8}>
            <ThemedText style={styles.saveButtonText}>{saving ? 'Kaydediliyor...' : '💾 Ürünü Kaydet'}</ThemedText>
          </TouchableOpacity>
        </ScrollView>

        {showSuccess && (
          <Animated.View style={[styles.successOverlay, { opacity: successAnim, transform: [{ scale: successAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}>
            <View style={[styles.successCard, { backgroundColor: theme.card }]}>
              <ThemedText style={{ fontSize: 56 }}>✅</ThemedText>
              <ThemedText style={[{ fontSize: 18, fontWeight: '700', textAlign: 'center' }, { color: theme.success }]}>Ürün Başarıyla Kaydedildi!</ThemedText>
            </View>
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 100 },
  header: { marginBottom: 24 },
  title: { fontSize: 30, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 15, fontWeight: '500' },
  cameraContainer: { height: 200, borderRadius: 16, overflow: 'hidden', marginBottom: 20, borderWidth: 2 },
  miniCamera: { flex: 1 },
  cameraScanHint: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', paddingVertical: 8, alignItems: 'center' },
  cameraScanHintText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  cameraPlaceholder: { height: 160, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginBottom: 20, gap: 8 },
  grantButton: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10, marginTop: 4 },
  grantButtonText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  barcodeDisplay: { borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  barcodeInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  barcodeIcon: { fontSize: 24 },
  barcodeLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  barcodeValue: { fontSize: 16, fontWeight: '700', fontFamily: 'monospace' },
  rescanButton: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, marginLeft: 8 },
  rescanText: { fontSize: 13, fontWeight: '600' },
  form: { gap: 16 },
  inputGroup: { gap: 6 },
  inputLabel: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
  input: { height: 50, borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 16, fontWeight: '500' },
  inputRow: { flexDirection: 'row', gap: 12 },
  saveButton: { marginTop: 28, paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  saveButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  successOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)' },
  successCard: { padding: 40, borderRadius: 24, alignItems: 'center', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 10 },
});
