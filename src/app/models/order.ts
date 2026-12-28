export interface OrderRequest {
  name: string;
  phone: string;
  email: string;
  quantity: number;
}

export interface Order {
  id: string;
  amount: number;
  paymentUrl: string;
}
