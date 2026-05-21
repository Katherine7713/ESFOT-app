import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/shared/api/supabase";
import { espacios, CreateEspacioDto, UpdateEspacioDto } from "@/types/espacio";

export const useEspacios = (userId: string) => {
    const queryClient = useQueryClient();

    const espaciosQuery = useQuery({
        queryKey: ["espacios", userId],
        queryFn: async (): Promise<espacios[]> => {
            const { data, error } = await supabase
                .from("espacios")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;
            return data as espacios[];
        },
        enabled: !!userId,
    });

    const addEspacio = useMutation({
        mutationFn: async (espacio: CreateEspacioDto) => {
            const { data, error } = await supabase
                .from("espacios")
                .insert([{ ...espacio, user_id: userId }])
                .select();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["espacios", userId] });
        },
    });

    const updateEspacio = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: UpdateEspacioDto }) => {
            const { data: result, error } = await supabase
                .from("espacios")
                .update(data)
                .eq("id", id)
                .select();

            if (error) throw error;
            return result;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["espacios", userId] });
        },
    });

    const deleteEspacio = useMutation({
        mutationFn: async (id: string) => {
            const { data, error } = await supabase
                .from("espacios")
                .delete()
                .eq("id", id);

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["espacios", userId] });
        },
    });

    return {
        espaciosQuery,
        addEspacio,
        updateEspacio,
        deleteEspacio,
    };
};