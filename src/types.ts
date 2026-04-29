import { Timestamp } from 'firebase/firestore';

export type UserRole = 'landlord' | 'tenant';

export interface User {
  uid: string;
  email: string;
  role: UserRole;
  name: string;
  isVerified: boolean;
  createdAt: Timestamp;
}

export type PropertyType = 'apartment' | 'house' | 'room';
export type PropertyStatus = 'available' | 'rented';

export interface Property {
  id?: string;
  landlordId: string;
  title: string;
  description: string;
  price: number;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  size: number;
  address: string;
  lat: number;
  lng: number;
  amenities: string[];
  images: string[];
  status: PropertyStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Favorite {
  id?: string;
  tenantId: string;
  propertyId: string;
  createdAt: Timestamp;
  property?: Property; // joined client-side
}

export interface Inquiry {
  id?: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  message: string;
  status: 'pending' | 'responded';
  createdAt: Timestamp;
  property?: Property; // joined client-side
  tenant?: User; // joined client-side
}
