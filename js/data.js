/**
 * CampusMart - Cấu hình & Dữ liệu mẫu
 * Sinh viên: PHAM KIEN CUONG - MSSV: 23689541
 */

const STUDENT_CONFIG = {
  mssv: '23689541',
  hoTen: 'PHAM KIEN CUONG',
  get lastDigit() {
    return Number(this.mssv.slice(-1));
  },
  get studentSeed() {
    return parseInt(this.mssv.slice(-3), 10) || 1;
  },
  get flashSeconds() {
    return 60 + (this.studentSeed % 180);
  },
  get bannerImageId() {
    return 100 + (this.studentSeed % 200);
  },
  get priceMultiplier() {
    return 20000 + (this.studentSeed % 50) * 100;
  },
  examStamp() {
    const raw = `${this.mssv}|${this.hoTen}`;
    let h = 5381;
    for (let i = 0; i < raw.length; i++) {
      h = Math.imul(h, 33) ^ raw.charCodeAt(i);
    }
    return String(Math.abs(h) % 1000000).padStart(6, '0');
  }
};

// Danh mục sản phẩm
const CATEGORIES = [
  { key: 'all', label: 'Tất cả', icon: 'fa-cubes' },
  { key: 'hoc_tap', label: 'Học tập', icon: 'fa-book-open' },
  { key: 'nuoc', label: 'Nước uống', icon: 'fa-mug-hot' },
  { key: 'do_an', label: 'Đồ ăn', icon: 'fa-utensils' },
];

// Dữ liệu sản phẩm mẫu ban đầu
const INITIAL_PRODUCTS = [
  {
    id: '1',
    name: 'Sổ tay kỹ thuật bìa da Campus',
    category: 'hoc_tap',
    basePrice: 1.5,
    stock: 45,
    unit: 'Cuốn',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60',
    description: 'Sổ tay kẻ ngang 200 trang chất lượng cao chống lóa mắt, bìa dập vân sang trọng dành cho sinh viên kỹ thuật.',
    featured: true,
    salesCount: 120
  },
  {
    id: '2',
    name: 'Bút bi Thiên Long Smooth 0.5mm',
    category: 'hoc_tap',
    basePrice: 0.5,
    stock: 200,
    unit: 'Cây',
    image: 'https://images.unsplash.com/photo-1585336261026-70e64f77fa8f?w=500&auto=format&fit=crop&q=60',
    description: 'Mực gel xanh đậm, trơn tru, khô nhanh, không bị lem khi viết trên tập vở thi cử.',
    featured: false,
    salesCount: 350
  },
  {
    id: '3',
    name: 'Nước suối Aquafina 500ml',
    category: 'nuoc',
    basePrice: 0.6,
    stock: 80,
    unit: 'Chai',
    image: 'https://images.unsplash.com/photo-1560023907-5f339617ea30?w=500&auto=format&fit=crop&q=60',
    description: 'Nước tinh khiết mát lạnh giúp bổ sung năng lượng tức thì trong giờ học căng thẳng.',
    featured: true,
    salesCount: 520
  },
  {
    id: '4',
    name: 'Trà sữa trân châu hoàng kim',
    category: 'nuoc',
    basePrice: 2.0,
    stock: 25,
    unit: 'Ly',
    image: 'https://images.unsplash.com/photo-1558857563-b371033873b8?w=500&auto=format&fit=crop&q=60',
    description: 'Trà sữa thơm béo chuẩn vị Đài Loan cùng topping trân châu dẻo dai nấu mới mỗi ngày.',
    featured: true,
    salesCount: 210
  },
  {
    id: '5',
    name: 'Bánh mì pate trứng đặc biệt KTX',
    category: 'do_an',
    basePrice: 1.5,
    stock: 30,
    unit: 'Ổ',
    image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=500&auto=format&fit=crop&q=60',
    description: 'Bánh mì giòn rụm kẹp pate gan béo ngậy, 2 trứng ốp la, dưa leo và sốt bơ đặc biệt.',
    featured: true,
    salesCount: 180
  },
  {
    id: '6',
    name: 'Mì tôm Hảo Hảo tôm chua cay',
    category: 'do_an',
    basePrice: 0.4,
    stock: 150,
    unit: 'Gói',
    image: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=500&auto=format&fit=crop&q=60',
    description: 'Hương vị tôm chua cay huyền thoại, món ăn đêm không thể thiếu của mọi sinh viên KTX.',
    featured: false,
    salesCount: 600
  },
  {
    id: '7',
    name: 'Máy tính Casio FX-580VN X',
    category: 'hoc_tap',
    basePrice: 25.0,
    stock: 12,
    unit: 'Chiếc',
    image: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=500&auto=format&fit=crop&q=60',
    description: 'Máy tính khoa học 521 tính năng, được phép mang vào phòng thi đại học & cao đẳng.',
    featured: false,
    salesCount: 40
  },
  {
    id: '8',
    name: 'Cà phê muối sữa đá Đắk Lắk',
    category: 'nuoc',
    basePrice: 1.2,
    stock: 40,
    unit: 'Ly',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&auto=format&fit=crop&q=60',
    description: 'Lớp kem béo mặn mặn hòa quyện cùng cà phê Robusta nguyên chất giúp tỉnh táo thức đêm ôn thi.',
    featured: false,
    salesCount: 190
  }
];
