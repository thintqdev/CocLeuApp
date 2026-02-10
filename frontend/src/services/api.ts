import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5005/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface Floor {
    id: number;
    name: string;
    width: number;
    height: number;
    createdAt?: string;
    updatedAt?: string;
    stalls?: Stall[];
    pois?: POI[];
}

export interface Stall {
    id: string;
    code: string;
    name: string;
    description?: string;
    ownerName: string;
    x: number;
    y: number;
    width: number;
    height: number;
    status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
    createdAt?: string;
    updatedAt?: string;
    floor?: Floor;
}

export interface POI {
    id: number;
    name: string;
    type: 'ENTRANCE' | 'EXIT' | 'WC' | 'STAIRS' | 'FOOD_COURT' | 'ATM' | 'INFO' | 'PARKING' | 'OTHER';
    x: number;
    y: number;
    width: number;
    height: number;
    floor?: Floor;
}

// Floor API
export const floorAPI = {
    getAll: () => apiClient.get<Floor[]>('/floors'),
    getById: (id: number) => apiClient.get<Floor>(`/floors/${id}`),
    create: (data: Partial<Floor>) => apiClient.post<Floor>('/floors', data),
    update: (id: number, data: Partial<Floor>) => apiClient.put<Floor>(`/floors/${id}`, data),
    delete: (id: number) => apiClient.delete(`/floors/${id}`),
};

// Stall API
export const stallAPI = {
    getAll: (floorId?: number) => 
        apiClient.get<Stall[]>('/stalls', { params: { floorId } }),
    getById: (id: string) => apiClient.get<Stall>(`/stalls/${id}`),
    create: (data: Partial<Stall> & { floorId: number }) => 
        apiClient.post<Stall>('/stalls', data),
    update: (id: string, data: Partial<Stall>) => 
        apiClient.put<Stall>(`/stalls/${id}`, data),
    delete: (id: string) => apiClient.delete(`/stalls/${id}`),
};

// POI API
export const poiAPI = {
    getAll: (floorId?: number) => 
        apiClient.get<POI[]>('/pois', { params: { floorId } }),
    create: (data: Partial<POI> & { floorId: number }) => 
        apiClient.post<POI>('/pois', data),
    update: (id: number, data: Partial<POI>) => 
        apiClient.put<POI>(`/pois/${id}`, data),
    delete: (id: number) => apiClient.delete(`/pois/${id}`),
};

export default apiClient;
