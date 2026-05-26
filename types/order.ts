export type OrderType = "commande" | "reservation";

export interface OrderPayload {
  firstName: string;
  lastName: string;
  phone: string;
  location: string;
  product: string;
  quantity: number;
  type: OrderType;
  date: string;
}

export interface CheckGratinResponse {
  available: boolean;
  count: number;
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  reservedDate?: string;
}
