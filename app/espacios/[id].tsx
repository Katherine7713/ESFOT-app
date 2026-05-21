import { supabase } from '@/shared/api/supabase';
import { espacios } from '@/types/espacio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image } from 'react-native';
import {
    Button,
    ScrollView,
    Text,
    Theme,
    XStack,
    YStack
} from 'tamagui';

export default function EspacioDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [espacio, setEspacio] = useState<espacios | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadEspacio = async () => {
            try {
                setLoading(true);
                const { data, error } = await supabase
                    .from("espacios")
                    .select("*")
                    .eq("id", id)
                    .single();

                if (error) throw error;
                if (data) setEspacio(data as espacios);

            } catch (e) {
                console.error("Error cargando el espacio:", e);
            } finally {
                setLoading(false);
            }
        };
        
        if (id) loadEspacio();
    }, [id]);

    if (loading) {
        return (
            <Theme name="light">
                <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">                    
                    <Text color="$colorMuted" marginTop="$2" fontSize={14}>Cargando espacio...</Text>
                </YStack>
            </Theme>
        );
    }

    if (!espacio) {
        return (
            <Theme name="light">
                <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background" padding="$4" gap="$3">
                    <Text color="$red10" fontSize={18} fontWeight="bold">Espacio no encontrado</Text>
                    <Button theme="blue" onPress={() => router.back()}>Volver</Button>
                </YStack>
            </Theme>
        );
    }

    return (
        <Theme name="light">
            <ScrollView backgroundColor="$background" flex={1} bounces={false}>
                <Image 
                    source={{ uri: espacio.photo_uri || "https://via.placeholder.com/350" }} 
                    style={{ width: '100%', height: 350, resizeMode: 'cover' }} 
                />
                
                <YStack 
                    padding="$5" 
                    backgroundColor="$background" 
                    marginTop={-20} 
                    borderTopLeftRadius={24} 
                    borderTopRightRadius={24}
                    gap="$4"
                    shadowColor="#000"
                    shadowOffset={{ width: 0, height: -2 }}
                    shadowOpacity={0.05}
                    shadowRadius={8}
                >
                    <Text fontSize={26} fontWeight="bold" color="$color">
                        {espacio.name}
                    </Text>
                    
                    <XStack justifyContent="space-between" alignItems="center" borderBottomWidth={1} borderBottomColor="$borderColor" paddingBottom="$3">
                        <Text fontSize={15} color="$colorMuted" fontWeight="500">
                            📍 {espacio.city || 'Desconocido'}, {espacio.country || 'Ecuador'}
                        </Text>
                        <Text fontSize={13} color="$colorMuted">
                            {new Date(espacio.created_at).toLocaleDateString()}
                        </Text>
                    </XStack>

                    <XStack gap="$3" flexWrap="wrap">
                        {espacio.capacity && (
                            <XStack backgroundColor="$backgroundHover" paddingVertical="$2" paddingHorizontal="$3" borderRadius="$3" borderWidth={1} borderColor="$borderColor">
                                <Text fontSize={14} color="$color">👥 Capacidad: <Text fontWeight="bold">{espacio.capacity} pers.</Text></Text>
                            </XStack>
                        )}
                        <XStack backgroundColor={espacio.is_available ? "$green2" : "$red2"} paddingVertical="$2" paddingHorizontal="$3" borderRadius="$3">
                            <Text fontSize={13} fontWeight="600" color={espacio.is_available ? "$green10" : "$red10"}>
                                {espacio.is_available ? "Disponible" : "Reservado"}
                            </Text>
                        </XStack>
                    </XStack>

                    {espacio.description && (
                        <YStack gap="$1" marginTop="$2">
                            <Text fontSize={16} fontWeight="bold" color="$color">Descripción</Text>
                            <Text fontSize={15} color="$color" lineHeight={22}>
                                {espacio.description}
                            </Text>
                        </YStack>
                    )}
                    

                    <Button 
                        backgroundColor="#1A3A5C" 
                        size="$5" 
                        borderRadius="$3"
                        marginTop="$4"
                        pressStyle={{ opacity: 0.85 }}
                        onPress={() => router.push({ pathname: '/mapa/[id]', params: { id: espacio.id } } as any)}
                    >
                        <Text color="#FFFFFF" fontWeight="700" fontSize={18}>
                            Ver ubicación en el Mapa
                        </Text>
                    </Button>

                    <Button 
                        backgroundColor="#1A3A5C" 
                        size="$5" 
                        borderRadius="$3"
                        marginTop="$4"
                        pressStyle={{ opacity: 0.85 }}
                        onPress={() => router.push({ pathname: '/editar/[id]', params: { id: espacio.id } } as any)}
                    >
                        <Text color="#FFFFFF" fontWeight="700" fontSize={18}>
                            Actualizar
                        </Text>
                    </Button>
                </YStack>
            </ScrollView>
        </Theme>
    );
}