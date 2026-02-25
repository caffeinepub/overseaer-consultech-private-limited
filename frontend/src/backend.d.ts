import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface InsuranceQuote {
    id: bigint;
    status: QuoteStatus;
    truckId: bigint;
    insuranceType: InsuranceType;
    userId: Principal;
    remarks: string;
}
export interface User {
    id: Principal;
    name: string;
    role: Role;
    email: string;
}
export type QuoteStatus = {
    __kind__: "pending";
    pending: null;
} | {
    __kind__: "approved";
    approved: bigint;
} | {
    __kind__: "rejected";
    rejected: string;
};
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Truck {
    id: bigint;
    engineNumber: string;
    model: string;
    ownerName: string;
    otherDetails: string;
    userId: Principal;
    insurancePolicyNumber: string;
    insuranceExpiryDate: bigint;
    registrationNumber: string;
    chassisNumber: string;
    truckNumber: string;
    registrationDate: bigint;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface Certificate {
    id: bigint;
    truckId: bigint;
    fileData: Uint8Array;
    isActive: boolean;
    certificateName: string;
    uploadedAt: bigint;
}
export interface UserProfile {
    name: string;
    role: Role;
    email: string;
    phone: string;
}
export enum InsuranceType {
    new_ = "new",
    renewal = "renewal"
}
export enum Role {
    admin = "admin",
    customer = "customer"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approveQuotation(quoteId: bigint, premium: bigint, remarks: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createTruck(userId: Principal, truckNumber: string, model: string, registrationDate: bigint, ownerName: string, otherDetails: string, engineNumber: string, chassisNumber: string, registrationNumber: string, insurancePolicyNumber: string, insuranceExpiryDate: bigint): Promise<bigint>;
    deleteTruck(truckId: bigint): Promise<void>;
    deleteUser(userId: Principal): Promise<void>;
    getAllCertificates(): Promise<Array<Certificate>>;
    getAllQuotes(): Promise<Array<InsuranceQuote>>;
    getAllTrucks(): Promise<Array<Truck>>;
    getAllUsers(): Promise<Array<User>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getTruck(truckId: bigint): Promise<Truck | null>;
    getTruckCertificates(truckId: bigint): Promise<Array<Certificate>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserQuotes(userId: Principal): Promise<Array<InsuranceQuote>>;
    getUserTrucks(userId: Principal): Promise<Array<Truck>>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    rejectQuotation(quoteId: bigint, reason: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    submitQuotationRequest(truckId: bigint, insuranceType: InsuranceType, remarks: string): Promise<bigint>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateTruck(truckId: bigint, truckNumber: string, model: string, registrationDate: bigint, ownerName: string, otherDetails: string, engineNumber: string, chassisNumber: string, registrationNumber: string, insurancePolicyNumber: string, insuranceExpiryDate: bigint): Promise<void>;
    uploadCertificate(truckId: bigint, certificateName: string, fileData: Uint8Array): Promise<bigint>;
}
