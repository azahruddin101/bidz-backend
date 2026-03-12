# Frontend API Integration Guide

This document provides a comprehensive guide for the frontend team to integrate with the Backend APIs. We use **TanStack Query (React Query)** for data fetching and **Zustand** for state management.

## Table of Contents
1. [Base Configuration](#base-configuration)
2. [Authentication State (Zustand)](#authentication-state-zustand)
3. [Authentication APIs](#authentication-apis)
4. [User Management APIs](#user-management-apis)
5. [PDF Generation APIs](#pdf-generation-apis)
6. [Best Practices](#best-practices)

---

## Base Configuration

### Axios Instance
Create a centralized axios instance with interceptors to handle authentication tokens.

```typescript
import axios from 'axios';
import { useAuthStore } from './store/authStore';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
```

---

## Authentication State (Zustand)

Manages user session and tokens.

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => set({ user, accessToken }),
      logout: () => set({ user: null, accessToken: null }),
    }),
    { name: 'auth-storage' }
  )
);
```

---

## Authentication APIs

### 1. User Login
**Endpoint:** `POST /auth/login`

```typescript
const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);
  
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const { data } = await api.post('/auth/login', credentials);
      return data.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken);
    },
  });
};
```

---

## PDF Generation APIs

This is a critical part of the application. The PDF generation uses `multipart/form-data` because it supports optional watermark images.

### 1. Generate PDF Document
**Endpoint:** `POST /pdf/generate-document`
**Content-Type:** `multipart/form-data`

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `templateType` | String | Yes | One of the 45+ template IDs (e.g., `non_blacklist_1`) |
| `commandant` | String | Yes | Name of the commandant |
| `organization`| String | Yes | Organization name |
| `address` | String | Yes | Full address |
| `tenderNo` | String | Yes | Tender reference number |
| `companyName` | String | Yes | Your company name |
| `signatoryName`| String | Yes | Name of the person signing |
| `designation` | String | Yes | Designation of the signatory |
| `marginTop` | Number | No | Top margin in mm (0-250, Default: 20) |
| `marginLeft` | Number | No | Left margin in mm (0-250, Default: 20) |
| `marginRight`| Number | No | Right margin in mm (0-250, Default: 20) |
| `watermarkImage`| File | No | Image file to be used as watermark |

#### Implementation Example (TanStack Query)

```typescript
const useGeneratePDF = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/pdf/generate-document', formData, {
        responseType: 'blob', // Important: PDF is returned as a binary stream
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return data;
    },
    onSuccess: (blob) => {
      // Create a download link for the PDF
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `document_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    },
  });
};
```

### 2. Generate PDF Preview (Watermarked)
**Endpoint:** `POST /pdf/generate-document-preview`
**Content-Type:** `multipart/form-data`

- Request body is exactly the same as `/pdf/generate-document`
- Response is a PDF binary (`blob`)
- Adds a fixed background text watermark `Gem E-Pulse` at top, center, and bottom

#### Implementation Example (TanStack Query)

```typescript
const useGeneratePDFPreview = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/pdf/generate-document-preview', formData, {
        responseType: 'blob',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return data;
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `preview_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    },
  });
};
```

#### Template Types List
The following `templateType` values are supported:
- **Non-Blacklisting:** `non_blacklist_1`, `non_blacklist_2`, `non_blacklist_3`
- **Make In India:** `make_in_india_1`, `make_in_india_2`, `make_in_india_3`
- **Escalation Matrix:** `escalation_matrix_1`, `escalation_matrix_2`, `escalation_matrix_3`
- **Non-Relation:** `non_relation_1`, `non_relation_2`, `non_relation_3`
- **Non-Conviction:** `non_conviction_1`, `non_conviction_2`, `non_conviction_3`
- **Financial Standing:** `financial_standing_1`, `financial_standing_2`, `financial_standing_3`
- **Bid Security:** `bid_security_1`, `bid_security_2`, `bid_security_3`
- **Warranty:** `warranty_declaration_1`, `warranty_declaration_2`, `warranty_declaration_3`
- **MSME EMD:** `msme_emd_1`, `msme_emd_2`, `msme_emd_3`
- **MSME Turnover:** `msme_turnover_1`, `msme_turnover_2`, `msme_turnover_3`
- **Bid Terms:** `bid_terms_1`, `bid_terms_2`, `bid_terms_3`
- **Land Border:** `land_border_1`, `land_border_2`, `land_border_3`
- **OEM Auth:** `oem_authorization_1`, `oem_authorization_2`, `oem_authorization_3`
- **Lowest Price:** `lowest_price_1`, `lowest_price_2`, `lowest_price_3`
- **MRP Declaration:** `mrp_declaration_1`, `mrp_declaration_2`, `mrp_declaration_3`

---

## User Management APIs

### 1. Get All Users (Admin)
**Endpoint:** `GET /users`

**Query Parameters:**
- `status`: `active` | `inactive`
- `role`: `user` | `admin`
- `search`: Search string (name/email)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

```typescript
const useUsers = (filters: UserFilters) => {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: async () => {
      const { data } = await api.get('/users', { params: filters });
      return data.data;
    },
  });
};
```

---

## Best Practices

1. **Error Handling:** Use global `onError` in `QueryClient` or local `onError` in hooks to display toast notifications.
2. **Types:** Always define interfaces for Request and Response bodies to ensure type safety.
3. **Caching:** Use appropriate `staleTime` for user profiles to minimize redundant API calls.
4. **Loading States:** Utilize `isLoading` and `isPending` from TanStack Query to show skeletons or spinners.
5. **Form Data:** When sending files (like watermarks), always use the `FormData` API and set the correct `Content-Type`.
