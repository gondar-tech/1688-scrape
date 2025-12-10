export interface PriceInfo {
  price: string;
  price_min?: string;
  price_max?: string;
  origin_price_min?: string;
  origin_price_max?: string;
  discount_price?: string;
}

export interface Product {
  item_id: string;
  product_url: string;
  title: string;
  title_origin: string;
  img: string;
  goods_score: string;
  price_info: PriceInfo;
  stock: string;
  category: string;
  video_url?: string;
}

export interface Category {
  id: string;
  name: string;
  count: number;
}
