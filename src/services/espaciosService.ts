import { supabase } from "@/shared/api/supabase";
import { CreateEspacioDto, espacios, UpdateEspacioDto } from "@/types/espacio";

const TABLE = 'espacios';

export async function getespacios(): Promise<espacios[]> {
    const { data, error } = await supabase
        .from(TABLE)
        .select('*')
        .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return data as espacios[];
}

export async function getespaciosById(id: string): Promise<espacios> {
    const { data, error } = await supabase
        .from(TABLE)
        .select('*')
        .eq('id', id)
        .single();
    
    if (error) throw new Error(error.message);
    return data as espacios;
}

export async function createespacios(dto: CreateEspacioDto): Promise<espacios> {
    const { data, error } = await supabase
        .from(TABLE)
        .insert(dto)
        .select()
        .single();
    
    if (error) throw new Error(error.message);
    return data as espacios;
}

export async function updateespacios(id: string, dto: UpdateEspacioDto): Promise<espacios> {
    const { data, error } = await supabase
        .from(TABLE)
        .update(dto)
        .eq('id', id)
        .select()
        .single();
    
    if (error) throw new Error(error.message);
    return data as espacios;
}

export async function deleteespacios(id: string): Promise<void> {
    const { error } = await supabase
        .from(TABLE)
        .delete()
        .eq('id', id);
    
    if (error) throw new Error(error.message);
}

export async function uploadespaciosPhoto(
    espaciosId: string,
    fileUri: string,
    mimeType: string = 'image/jpeg'
): Promise<string> {
    const fileName = `${espaciosId}_${Date.now()}.jpg`;
    const filePath = `espacios/${fileName}`;
    
    const response = await fetch(fileUri);
    const blob = await response.blob();
    
    const { error: uploadError } = await supabase.storage
        .from('espacios-photos')
        .upload(filePath, blob, { contentType: mimeType, upsert: true });
    
    if (uploadError) throw new Error(uploadError.message);
    
    const { data } = supabase.storage
        .from('espacios-photos')
        .getPublicUrl(filePath);
    
    return data.publicUrl;
}