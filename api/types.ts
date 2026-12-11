export interface ProductPayload {
  title: string;
  price: number;
  description: string;
  image: string;
  category: string;
}

export interface Product extends ProductPayload {
  id: number;
  rating?: {
    rate: number;
    count: number;
  };
}

export interface UserAddress {
  city: string;
  street: string;
  number: number;
  zipcode: string;
  geolocation: {
    lat: string;
    long: string;
  };
}

export interface UserPayload {
  email: string;
  username: string;
  password: string;
  name: {
    firstname: string;
    lastname: string;
  };
  address: UserAddress;
  phone: string;
}

export interface User extends UserPayload {
  id: number;
  __v?: number;
}

export interface CartProduct {
  productId: number;
  quantity: number;
}

export interface CartPayload {
  userId: number;
  date: string;
  products: CartProduct[];
}

export interface Cart extends CartPayload {
  id: number;
  __v?: number;
}
