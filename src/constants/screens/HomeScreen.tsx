import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, Pressable, Image, TextInput, ActivityIndicator, Modal 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { STUDENT, BANNER_IMAGE_ID, PRICE_MULTIPLIER, FLASH_SECONDS, examStamp } from '@constants/student';
import { COLORS } from '@constants/theme';
import { fetchProductsFromAPI, Product } from '@services/productApi';

// Hook đếm ngược thời gian Flash
const useCountdown = (initialSeconds: number) => {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const HomeScreen = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [products, setProducts] = useState<Product[]>([]);
  
  const [selectedCategory, setSelectedCategory] = useState('hoc_tap');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // State quản lý Modal đặt món
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const flashTime = useCountdown(FLASH_SECONDS);

  // Hàm gọi API lấy dữ liệu
  const loadData = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await fetchProductsFromAPI();
      setProducts(data);
      setLoading(false);
    } catch (err) {
      setError(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentColors = isDarkMode ? {
    bg: COLORS.darkBackground,
    surface: COLORS.darkSurface,
    text: COLORS.darkText,
  } : {
    bg: COLORS.background,
    surface: COLORS.surface,
    text: COLORS.text,
  };

  // Thứ tự 4 chip cho số cuối 1: Học tập -> Nước -> Đồ ăn -> Tất cả
  const chips = [
    { key: 'hoc_tap', label: 'Học tập' },
    { key: 'nuoc', label: 'Nước' },
    { key: 'do_an', label: 'Đồ ăn' },
    { key: 'all', label: 'Tất cả' },
  ];

  // Lọc sản phẩm theo chip và ô tìm kiếm
  const filteredProducts = products.filter(item => {
    const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentColors.bg }]}>
      
      {/* HEADER */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <View>
          <Text style={styles.headerTitle}>CAMPUSMART</Text>
          <Text style={styles.headerSubtitle}>Tiện lợi KTX</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable style={styles.themeButton} onPress={() => setIsDarkMode(!isDarkMode)}>
            <Text style={styles.themeButtonText}>{isDarkMode ? 'Tối' : 'Sáng / Tối'}</Text>
          </Pressable>
          <Text style={styles.flashText}>Flash {flashTime}</Text>
        </View>
      </View>

      {/* Ô TÌM KIẾM (Placeholder có MSSV) */}
      <View style={[styles.searchContainer, { backgroundColor: currentColors.surface, borderColor: COLORS.border }]}>
        <TextInput
          style={[styles.searchInput, { color: currentColors.text }]}
          placeholder={`Tìm món, nước, đồ dùng — ${STUDENT.mssv}`}
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* BANNER ẢNH (Dùng resizeMode="cover") */}
      <Image
        source={{ uri: `https://picsum.photos/id/${BANNER_IMAGE_ID}/800/320` }}
        style={styles.banner}
        resizeMode="cover"
      />

      {/* THANH 4 CHIP */}
      <View style={styles.chipContainer}>
        {chips.map(chip => {
          const isSelected = selectedCategory === chip.key;
          return (
            <Pressable
              key={chip.key}
              style={[
                styles.chip,
                { backgroundColor: isSelected ? COLORS.primary : currentColors.surface, borderColor: COLORS.border }
              ]}
              onPress={() => setSelectedCategory(chip.key)}
            >
              <Text style={[styles.chipText, { color: isSelected ? '#FFFFFF' : currentColors.text }]}>
                {chip.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 3 TRẠNG THÁI UI (Đang tải, Có dữ liệu, Lỗi mạng) */}
      {loading ? (
        // TRẠNG THÁI 1: ĐANG TẢI
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.statusText, { color: currentColors.text }]}>Đang tải món...</Text>
        </View>
      ) : error ? (
        // TRẠNG THÁI 2: LỖI MẠNG
        <View style={styles.centerContainer}>
          <Text style={styles.errorMssvText}>{STUDENT.mssv}</Text>
          <Text style={styles.errorTitle}>Không tải được dữ liệu món.</Text>
          <Pressable style={styles.retryButton} onPress={loadData}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </Pressable>
        </View>
      ) : (
        // TRẠNG THÁI 3: CÓ DỮ LIỆU
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => `${STUDENT.mssv}-${item.id}`}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: currentColors.text }]}>Không có món phù hợp</Text>
          }
          renderItem={({ item }) => {
            const formattedPrice = Math.round(item.price * PRICE_MULTIPLIER).toLocaleString('vi-VN') + ' đ';

            return (
              <Pressable 
                style={[styles.productCard, { backgroundColor: currentColors.surface }]}
                onPress={() => {
                  setSelectedProduct(item);
                  setModalVisible(true);
                }}
              >
                <View style={styles.productInfo}>
                  <Text style={[styles.productName, { color: currentColors.text }]}>{item.name}</Text>
                  <Text style={[styles.productPrice, { color: COLORS.primary }]}>{formattedPrice}</Text>
                  <Text style={styles.productCategory}>{item.category}</Text>
                </View>
                <Pressable 
                  style={styles.orderButton}
                  onPress={() => {
                    setSelectedProduct(item);
                    setModalVisible(true);
                  }}
                >
                  <Text style={styles.orderButtonText}>Đặt</Text>
                </Pressable>
              </Pressable>
            );
          }}
        />
      )}

      {/* MODAL ĐẶT MÓN (Hiệu ứng fade cho số cuối 1) */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentColors.surface }]}>
            <Text style={[styles.modalTitle, { color: currentColors.text }]}>Xác nhận đặt món</Text>
            {selectedProduct && (
              <>
                <Text style={[styles.modalItemName, { color: COLORS.primary }]}>{selectedProduct.name}</Text>
                <Text style={[styles.modalItemPrice, { color: currentColors.text }]}>
                  Giá: {Math.round(selectedProduct.price * PRICE_MULTIPLIER).toLocaleString('vi-VN')} đ
                </Text>
              </>
            )}
            <Pressable 
              style={styles.modalConfirmButton} 
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalConfirmText}>Xác nhận</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* WATERMARK Ở CHÂN MÀN HÌNH (Vì số cuối là 1) */}
      <Text style={styles.watermark}>
        TH1 · {STUDENT.mssv} · {STUDENT.hoTen} · #{examStamp()}
      </Text>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 8, marginBottom: 8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  headerSubtitle: { fontSize: 12, color: '#E2E8F0' },
  headerRight: { alignItems: 'flex-end' },
  themeButton: { backgroundColor: '#FFFFFF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginBottom: 4 },
  themeButtonText: { fontSize: 11, fontWeight: 'bold', color: COLORS.primary },
  flashText: { fontSize: 12, fontWeight: 'bold', color: COLORS.secondary },
  searchContainer: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 8 },
  searchInput: { fontSize: 13 },
  banner: { width: '100%', height: 110, borderRadius: 8, marginBottom: 8 },
  chipContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  chip: { flex: 1, paddingVertical: 6, marginHorizontal: 2, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
  chipText: { fontSize: 12, fontWeight: '600' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  statusText: { marginTop: 10, fontSize: 14 },
  errorMssvText: { color: COLORS.error, fontWeight: 'bold', fontSize: 16, marginBottom: 4 },
  errorTitle: { fontSize: 14, color: COLORS.text, marginBottom: 16 },
  retryButton: { backgroundColor: COLORS.error, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20 },
  retryButtonText: { color: '#FFFFFF', fontWeight: 'bold' },
  productCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 8, marginBottom: 8 },
  productInfo: { flex: 1 },
  productName: { fontSize: 14, fontWeight: 'bold' },
  productPrice: { fontSize: 13, fontWeight: 'bold', marginVertical: 2 },
  productCategory: { fontSize: 10, color: COLORS.textLight },
  orderButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
  orderButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  emptyText: { textAlign: 'center', marginTop: 20, fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '80%', padding: 20, borderRadius: 12, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  modalItemName: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  modalItemPrice: { fontSize: 14, marginBottom: 16 },
  modalConfirmButton: { backgroundColor: COLORS.primary, width: '100%', padding: 10, borderRadius: 8, alignItems: 'center' },
  modalConfirmText: { color: '#FFFFFF', fontWeight: 'bold' },
  watermark: { textAlign: 'center', color: COLORS.textLight, fontSize: 11, marginTop: 4 }
});

export default HomeScreen;