import { useCallback, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useFocusEffect } from 'expo-router';

import { ScannerOverlay } from '@/components/scanner-overlay';
import { ScanResultOverlay } from '@/components/scan-result-overlay';
import { ThemedText } from '@/components/themed-text';
import { getProductByBarcode, Product } from '@/services/database';
import { useTheme } from '@/hooks/use-theme';

export default function ScanScreen() {
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [isActive, setIsActive] = useState(true);
  const lastScannedRef = useRef<string>('');
  const scanCooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useFocusEffect(
    useCallback(() => {
      // Reset state when screen is focused
      setIsActive(true);
      setScannedProduct(null);
      setNotFound(false);
      setScannedBarcode('');
      lastScannedRef.current = '';

      return () => {
        setIsActive(false);
        if (scanCooldownRef.current) {
          clearTimeout(scanCooldownRef.current);
        }
      };
    }, [])
  );

  const handleBarcodeScanned = useCallback(async (result: BarcodeScanningResult) => {
    const { data } = result;

    // Prevent duplicate scans
    if (data === lastScannedRef.current) return;
    lastScannedRef.current = data;

    // Set cooldown
    if (scanCooldownRef.current) {
      clearTimeout(scanCooldownRef.current);
    }
    scanCooldownRef.current = setTimeout(() => {
      lastScannedRef.current = '';
    }, 3000);

    setScannedBarcode(data);

    try {
      const product = await getProductByBarcode(data);
      if (product) {
        setScannedProduct(product);
        setNotFound(false);
      } else {
        setScannedProduct(null);
        setNotFound(true);
      }
    } catch (error) {
      console.error('Barcode lookup error:', error);
      setScannedProduct(null);
      setNotFound(true);
    }
  }, []);

  const handleDismissResult = useCallback(() => {
    setScannedProduct(null);
    setNotFound(false);
    setScannedBarcode('');
    lastScannedRef.current = '';
  }, []);

  if (!permission) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.background }]}>
        <ThemedText style={styles.loadingText}>Kamera izni kontrol ediliyor...</ThemedText>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.background }]}>
        <View style={styles.permissionCard}>
          <ThemedText style={styles.permissionIcon}>📷</ThemedText>
          <ThemedText style={[styles.permissionTitle, { color: theme.text }]}>
            Kamera İzni Gerekli
          </ThemedText>
          <ThemedText style={[styles.permissionText, { color: theme.textSecondary }]}>
            Barkod tarayabilmek için kamera erişimine izin vermeniz gerekiyor.
          </ThemedText>
          <TouchableOpacity
            style={[styles.permissionButton, { backgroundColor: theme.primary }]}
            onPress={requestPermission}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.permissionButtonText}>İzin Ver</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const showResult = scannedProduct !== null || notFound;

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        enableTorch={torchEnabled}
        active={isActive}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr', 'code93', 'codabar', 'itf14'],
        }}
        onBarcodeScanned={showResult ? undefined : handleBarcodeScanned}
      />

      {/* Scanner overlay */}
      {!showResult && <ScannerOverlay isScanning={!showResult} />}

      {/* Top bar */}
      <View style={styles.topBar}>
        <ThemedText style={styles.topBarTitle}>Barkod Tara</ThemedText>
        <TouchableOpacity
          style={[styles.torchButton, torchEnabled && styles.torchActive]}
          onPress={() => setTorchEnabled((prev) => !prev)}
          activeOpacity={0.7}
        >
          <ThemedText style={styles.torchIcon}>{torchEnabled ? '🔦' : '💡'}</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Instruction text */}
      {!showResult && (
        <View style={styles.instructionContainer}>
          <ThemedText style={styles.instructionText}>
            Barkodu çerçevenin içine yerleştirin
          </ThemedText>
        </View>
      )}

      {/* Scan result overlay */}
      {showResult && (
        <ScanResultOverlay
          product={scannedProduct}
          notFound={notFound}
          barcode={scannedBarcode}
          onDismiss={handleDismissResult}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  permissionCard: {
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  permissionIcon: {
    fontSize: 64,
    marginBottom: 8,
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  permissionButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  topBarTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  torchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  torchActive: {
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  torchIcon: {
    fontSize: 22,
  },
  instructionContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    overflow: 'hidden',
  },
});
