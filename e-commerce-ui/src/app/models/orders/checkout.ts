export interface CheckoutRequest {
  fullName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  paymentMethod: 'UPI' | 'Card' | 'CashOnDelivery';
}