import { PRICE_MULTIPLIER } from '../constants/student';

export interface ProductItem {
  id: number;
  title: string;
  price: number;
  displayPrice: string;
  image: string;
  category: 'food' | 'drink' | 'study';
  description: string;
}

export async function fetchProducts(): Promise<ProductItem[]> {
  const res = await fetch('https://fakestoreapi.com/products?limit=8');
  if (!res.ok) throw new Error('Network response was not ok');
  const data = await res.json();
  
  return data.map((item: any) => {
    let cat: 'food' | 'drink' | 'study' = 'food';
    
    // Ánh xạ đúng chuẩn theo yêu cầu đề bài:
    // - Nếu category có chứa 'clothing' -> 'study' (Học tập)
    // - Nếu category có chứa 'jewel' (jewelery) -> 'drink' (Nước)
    // - Các loại còn lại (như electronics, ...) -> 'food' (Đồ ăn)
    if (item.category.includes('clothing')) {
      cat = 'study';
    } else if (item.category.includes('jewel')) {
      cat = 'drink';
    } else {
      cat = 'food';
    }

    const calculatedPrice = Math.round(item.price * PRICE_MULTIPLIER);
    return {
      id: item.id,
      title: item.title,
      price: calculatedPrice,
      displayPrice: calculatedPrice.toLocaleString('vi-VN') + ' đ',
      image: item.image,
      category: cat,
      description: item.description,
    };
  });
}