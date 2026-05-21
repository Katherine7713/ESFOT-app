export type espacios = {
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    photo_uri: string | null;
    city: string | null;
    country: string | null;
    latitude: number | null;
    longitude: number | null;
    capacity: number | null;
    is_available: boolean;
    created_at: string;
}

export type CreateEspacioDto = Omit<espacios, 'id' | 'created_at'>;
export type UpdateEspacioDto = Partial<CreateEspacioDto>;