export interface Product {
    id: string;
    name: string;
    category: 'hoc_tap' | 'nuoc' | 'do_an';
    price: number;
  }
  
  export const fetchProductsFromAPI = async (): Promise<Product[]> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Giả lập 15% xác suất lỗi mạng để bạn test màn hình "Lỗi mạng"
        if (Math.random() < 0.15) {
          reject(new Error('Network error'));
        } else {
          resolve([
            { id: '1', name: 'Sổ tay kỹ thuật', category: 'hoc_tap', price: 1.5 },
            { id: '2', name: 'Bút bi Thiên Long', category: 'hoc_tap', price: 0.5 },
            { id: '3', name: 'Nước suối Aquafina', category: 'nuoc', price: 0.6 },
            { id: '4', name: 'Trà sữa trân châu', category: 'nuoc', price: 2.0 },
            { id: '5', name: 'Bánh mì pate', category: 'do_an', price: 1.5 },
            { id: '6', name: 'Mì tôm Hảo Hảo', category: 'do_an', price: 0.4 },
          ]);
        }
      }, 1200); // Đợi 1.2 giây để hiện màn hình Đang tải
    });
  };