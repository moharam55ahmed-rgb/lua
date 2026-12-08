"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  clearCustomerToken,
  customerApi,
  getCustomerToken,
} from "@/lib/api";
import type { CustomerIdentityType, CustomerProfile } from "@/types";

interface CustomerAuthContextValue {
  customer: CustomerProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<CustomerProfile>;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    id_type?: CustomerIdentityType;
    id_number?: string;
    date_of_birth?: string;
    license_number?: string;
  }) => Promise<CustomerProfile>;
  logout: () => Promise<void>;
  updateProfile: (payload: {
    name: string;
    phone: string;
    id_type?: CustomerIdentityType;
    id_number?: string;
    date_of_birth?: string;
    license_number?: string;
  }) => Promise<CustomerProfile>;
  refreshCustomer: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue>({
  customer: null,
  loading: true,
  login: async () => {
    throw new Error("CustomerAuthProvider not mounted");
  },
  register: async () => {
    throw new Error("CustomerAuthProvider not mounted");
  },
  logout: async () => {},
  updateProfile: async () => {
    throw new Error("CustomerAuthProvider not mounted");
  },
  refreshCustomer: async () => {},
});

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshCustomer = useCallback(async () => {
    const token = getCustomerToken();
    if (!token) {
      setCustomer(null);
      setLoading(false);
      return;
    }
    try {
      const me = await customerApi.me();
      setCustomer(me);
    } catch {
      clearCustomerToken();
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCustomer();
  }, [refreshCustomer]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await customerApi.login(email, password);
    setCustomer(res.customer);
    return res.customer;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      id_type?: CustomerIdentityType;
      id_number?: string;
      date_of_birth?: string;
      license_number?: string;
    }) => {
      const res = await customerApi.register(payload);
      setCustomer(res.customer);
      return res.customer;
    },
    []
  );

  const logout = useCallback(async () => {
    await customerApi.logout();
    setCustomer(null);
  }, []);

  const updateProfile = useCallback(
    async (payload: {
      name: string;
      phone: string;
      id_type?: CustomerIdentityType;
      id_number?: string;
      date_of_birth?: string;
      license_number?: string;
    }) => {
      const res = await customerApi.updateProfile(payload);
      setCustomer(res.customer);
      return res.customer;
    },
    []
  );

  const value = useMemo<CustomerAuthContextValue>(
    () => ({
      customer,
      loading,
      login,
      register,
      logout,
      updateProfile,
      refreshCustomer,
    }),
    [customer, loading, login, register, logout, updateProfile, refreshCustomer]
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}
