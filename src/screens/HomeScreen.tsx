import React, { useState, useEffect, useMemo, useReducer, useCallback } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  TextInput,
  Image,
  FlatList,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  Switch,
  Pressable
} from 'react-native';

import { STUDENT, VARIANT, FLASH_SECONDS, BANNER_IMAGE_ID, examStamp } from '../constants/student';
import { COLORS, DARK_COLORS } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useCountdown } from '../hooks/useCountdown';
import { fetchProducts, ProductItem } from '../services/productApi';

import { Typography } from '../components/ui/Typography';
import { ShopButton } from '../components/ui/ShopButton';

type CategoryId = 'all' | 'food' | 'drink' | 'study';

type QuantityAction = { type: 'ADD' | 'REMOVE' | 'RESET' };
function quantityReducer(state: number, action: QuantityAction): number {
  switch (action.type) {
    case 'ADD':
      return state + 1;
    case 'REMOVE':
      return state > 1 ? state - 1 : 1;
    case 'RESET':
      return 1;
    default:
      return state;
  }
}

export function HomeScreen() {
  const { isDark, toggleTheme } = useTheme();
  const themeColors = isDark ? DARK_COLORS : COLORS;
  const stamp = examStamp();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const [searchText, setSearchText] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');

  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [quantity, dispatchQuantity] = useReducer(quantityReducer, 1);

  const { formatted } = useCountdown(FLASH_SECONDS);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(false);
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchText = item.title.toLowerCase().includes(searchText.toLowerCase());
      const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchText && matchCategory;
    });
  }, [products, searchText, selectedCategory]);

  const handleOpenModal = useCallback((item: ProductItem) => {
    setSelectedProduct(item);
    dispatchQuantity({ type: 'RESET' });
    setModalVisible(true);
  }, []);

  const handleConfirmOrder = () => {
    if (!selectedProduct) return;
    Alert.alert(
      `CampusMart · ${STUDENT.mssv}`,
      `${STUDENT.hoTen} (#${stamp}) đã ghi nhận: ${selectedProduct.title} × ${quantity}. Nhận tại quầy KTX.`
    );
    setModalVisible(false);
  };

  const chips: { id: CategoryId; label: string }[] = [
    { id: 'study', label: 'Học tập' },
    { id: 'drink', label: 'Nước' },
    { id: 'food', label: 'Đồ ăn' },
    { id: 'all', label: 'Tất cả' },
  ];

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.topRow}>
        <Typography variant="bold" color={themeColors.primary} style={styles.brandTitle}>
          CAMPUSMART
        </Typography>
        {VARIANT.themeControl === 'switch' ? (
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: themeColors.border, true: themeColors.primary }}
          />
        ) : (
          <Pressable onPress={toggleTheme} style={[styles.themePressable, { backgroundColor: themeColors.border }]}>
            <Typography variant="regular" color={themeColors.primary}>
              {isDark ? 'Sáng' : 'Tối'}
            </Typography>
          </Pressable>
        )}
      </View>
      <View style={styles.subRow}>
        <Typography variant="regular" color={themeColors.textLight}>
          Tiện lợi KTX
        </Typography>
        <Typography variant="medium" color={themeColors.secondary}>
          Flash {formatted}
        </Typography>
      </View>

      <TextInput
        style={[styles.searchInput, { backgroundColor: themeColors.surface, color: themeColors.text, borderColor: themeColors.border }]}
        placeholder={`Tìm món, nước, đồ dùng — ${STUDENT.mssv}`}
        placeholderTextColor={themeColors.textLight}
        value={searchText}
        onChangeText={setSearchText}
      />

      <Image
        source={{ uri: `https://picsum.photos/id/${BANNER_IMAGE_ID}/800/320` }}
        style={styles.banner}
        resizeMode="cover"
      />

      <View style={styles.chipsRow}>
        {chips.map((chip) => {
          const isActive = selectedCategory === chip.id;
          return (
            <TouchableOpacity
              key={chip.id}
              style={[
                styles.chip,
                { backgroundColor: isActive ? themeColors.primary : themeColors.surface, borderColor: themeColors.border },
              ]}
              onPress={() => setSelectedCategory(chip.id)}
            >
              <Typography variant="regular" color={isActive ? '#FFFFFF' : themeColors.text}>
                {chip.label}
              </Typography>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderSignatureFooter = () => (
    <View style={styles.signatureContainer}>
      <Typography variant="regular" color={themeColors.textLight}>
        TH1 · {STUDENT.mssv} · {STUDENT.hoTen} · #{stamp}
      </Typography>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Typography variant="regular" color={themeColors.text} style={styles.loadingText}>
            Đang tải món…
          </Typography>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
        <View style={styles.centerContainer}>
          <Typography variant="bold" color={themeColors.error} style={styles.errorMssv}>
            {STUDENT.mssv}
          </Typography>
          <Typography variant="regular" color={themeColors.text} style={styles.errorText}>
            Không tải được dữ liệu món.
          </Typography>
          <ShopButton title="Thử lại" onPress={loadData} variant="primary" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <FlatList
        style={{ flex: 1 }}
        data={filteredProducts}
        keyExtractor={(item) => `${STUDENT.mssv}-${item.id}`}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderSignatureFooter}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}
            onPress={() => handleOpenModal(item)}
          >
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.cardContent}>
              <Typography variant="medium" color={themeColors.text} numberOfLines={1}>
                {item.title}
              </Typography>
              <Typography variant="bold" color={themeColors.primary}>
                {item.displayPrice}
              </Typography>
              <Typography variant="regular" color={themeColors.textLight}>
                {item.category === 'food' ? 'Đồ ăn' : item.category === 'drink' ? 'Nước' : 'Học tập'}
              </Typography>
            </View>
            <ShopButton title="Đặt" onPress={() => handleOpenModal(item)} variant="primary" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Typography variant="regular" color={themeColors.textLight}>
              Không có món phù hợp
            </Typography>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType={VARIANT.modalAnimation}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: themeColors.surface }]}>
            <Typography variant="regular" color={themeColors.textLight} style={styles.modalHeaderInfo}>
              TH1 · {STUDENT.mssv} · {STUDENT.hoTen} · #{stamp}
            </Typography>

            {selectedProduct && (
              <>
                <Image source={{ uri: selectedProduct.image }} style={styles.modalImage} />
                <Typography variant="bold" color={themeColors.text} style={styles.modalTitle}>
                  {selectedProduct.title}
                </Typography>
                <Typography variant="bold" color={themeColors.primary} style={styles.modalPrice}>
                  {selectedProduct.displayPrice}
                </Typography>
                <Typography variant="regular" color={themeColors.textLight} style={styles.modalCategory}>
                  Danh mục: {selectedProduct.category}
                </Typography>
                <Typography variant="regular" color={themeColors.textLight} numberOfLines={2} style={styles.modalDesc}>
                  {selectedProduct.description}
                </Typography>

                <View style={styles.counterRow}>
                  <TouchableOpacity
                    style={[styles.counterBtn, { borderColor: themeColors.border }]}
                    onPress={() => dispatchQuantity({ type: 'REMOVE' })}
                  >
                    <Typography variant="bold" color={themeColors.text}>−</Typography>
                  </TouchableOpacity>
                  <Typography variant="bold" color={themeColors.text} style={styles.counterValue}>
                    {quantity}
                  </Typography>
                  <TouchableOpacity
                    style={[styles.counterBtn, { borderColor: themeColors.border }]}
                    onPress={() => dispatchQuantity({ type: 'ADD' })}
                  >
                    <Typography variant="bold" color={themeColors.text}>+</Typography>
                  </TouchableOpacity>
                </View>

                <ShopButton
                  title="Xác nhận đặt"
                  onPress={handleConfirmOrder}
                  variant="primary"
                />
              </>
            )}

            <ShopButton
              title="Đóng"
              onPress={() => setModalVisible(false)}
              variant="outline"
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 16 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12 },
  errorMssv: { fontSize: 20, color: '#DC2626', marginBottom: 8 },
  errorText: { marginBottom: 16 },
  headerContainer: { marginBottom: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandTitle: { fontSize: 22 },
  subRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  themePressable: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  searchInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, height: 44, marginBottom: 12 },
  banner: { width: '100%', height: 140, borderRadius: 12, marginBottom: 12 },
  chipsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  chip: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1 },
  card: { flexDirection: 'row', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 12, alignItems: 'center' },
  cardImage: { width: 60, height: 60, borderRadius: 8, marginRight: 12 },
  cardContent: { flex: 1, marginRight: 8 },
  signatureContainer: { alignItems: 'center', paddingVertical: 16 },
  emptyContainer: { alignItems: 'center', marginTop: 24 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { borderRadius: 16, padding: 20, alignItems: 'center' },
  modalHeaderInfo: { fontSize: 12, marginBottom: 12 },
  modalImage: { width: 100, height: 100, borderRadius: 8, marginBottom: 12 },
  modalTitle: { textAlign: 'center', marginBottom: 4 },
  modalPrice: { marginBottom: 4 },
  modalCategory: { fontSize: 12, marginBottom: 8 },
  modalDesc: { textAlign: 'center', marginBottom: 16, fontSize: 12 },
  counterRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  counterBtn: { width: 36, height: 36, borderWidth: 1, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  counterValue: { marginHorizontal: 20, fontSize: 18 }
});