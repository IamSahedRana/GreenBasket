export type ApiMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  meta?: ApiMeta;
};

export type CategoryRef = { _id: string; name: string; slug: string };
export type StoreRef = { _id: string; name: string; slug: string };

export type Category = {
  _id: string;
  name: string;
  slug: string;
  image: string;
  productCount: number;
};

export type Store = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  logo: string;
  isActive: boolean;
  manager?: { _id: string; name: string; email: string };
  productCount: number;
};

export type Product = {
  _id: string;
  name: string;
  description: string;
  image: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  discountPercent: number;
  stock: number;
  availability: "in_stock" | "low_stock" | "out_of_stock";
  store: StoreRef;
  category: CategoryRef;
  createdAt: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
  lineTotal: number;
  unavailable: boolean;
  note?: string;
};

export type Cart = {
  store: { _id: string; name: string } | null;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
};

export type OrderItem = {
  productId: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  quantity: number;
  lineTotal: number;
};

export type Order = {
  _id: string;
  orderNumber: string;
  store: { _id: string; name: string };
  customer?: { name: string; email: string };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  delivery: { name: string; phone: string; address: string; note?: string };
  paymentMethod: "cod" | "stripe";
  paymentStatus: "unpaid" | "paid";
  orderStatus: string;
  statusHistory: { status: string; at: string; note?: string }[];
  refundNeeded: boolean;
  createdAt: string;
};

export type Transaction = {
  _id: string;
  tranId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  method: "cod" | "stripe";
  status: string;
  paidAt: string | null;
  createdAt: string;
};


export type ManagerStats = {
  counts: {
    products: number;
    available: number;
    lowStock: number;
    outOfStock: number;
    orders: number;
    pending: number;
    completed: number;
  };
  sales: number;
  salesByDay: { date: string; sales: number }[];
  ordersByStatus: { status: string; count: number }[];
  stockBreakdown: { label: "Available" | "Low stock" | "Out of stock"; count: number }[];
};

export type CustomerStats = {
  counts: { total: number; pending: number; completed: number; cancelled: number };
  totalSpent: number;
  ordersByStatus: { status: string; count: number }[];
  spendByMonth: { month: string; amount: number }[];
  recentOrders: Order[];
};
