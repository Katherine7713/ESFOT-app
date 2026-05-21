import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Button, Text, Theme, YStack } from 'tamagui';

import LeafletMap from '@/components/LeafletMap';
import { supabase } from '@/shared/api/supabase';
import { espacios } from '@/types/espacio';

export default function MapDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [espacio, setEspacio] = useState<espacios | null>(null);
    const [userLoc, setUserLoc] = useState<{ lat: number, lng: number } | null>(null);
    const [loading, setLoading] = useState(true);
    const [locMessage, setLocMessage] = useState("Cargando información...");

    useEffect(() => {
        const loadData = async () => {
            try {
                setLocMessage("Buscando el espacio...");
                
                const { data: espacioData, error } = await supabase
                    .from("espacios")
                    .select("*")
                    .eq("id", id)
                    .single();

                if (error) throw error;

                if (espacioData) {
                    setEspacio(espacioData as espacios);

                    if (espacioData.latitude != null && espacioData.longitude != null) {
                        setLocMessage("Calculando ruta...");
                        const { status } = await Location.requestForegroundPermissionsAsync();
                        
                        if (status === 'granted') {
                            const location = await Location.getCurrentPositionAsync({});
                            setUserLoc({
                                lat: location.coords.latitude,
                                lng: location.coords.longitude
                            });
                        }
                    }
                }
            } catch (e) {
                console.error("Error al cargar los datos del mapa:", e);
            } finally {
                setLoading(false);
            }
        };

        if (id) loadData();
    }, [id]);

    if (loading) {
        return (
            <Theme name="light">
                <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background" padding="$4" gap="$2">
                    <Text fontSize={16} color="#1A3A5C" fontWeight="500">
                        {locMessage}
                    </Text>
                </YStack>
            </Theme>
        );
    }

    if (!espacio || espacio.latitude == null || espacio.longitude == null) {
        return (
            <Theme name="light">
                <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background" padding="$5" gap="$3">
                    <Text fontSize={16} color="$colorMuted" textAlign="center">
                        Ubicación no disponible para este espacio.
                    </Text>
                    <Button 
                        backgroundColor="#1A3A5C" 
                        onPress={() => router.back()}
                        size="$4"
                        borderRadius="$3"
                    >
                        Volver
                    </Button>
                </YStack>
            </Theme>
        );
    }

    return (
        <Theme name="light">
            <YStack flex={1} backgroundColor="$background">
                <YStack 
                    padding="$4" 
                    backgroundColor="$background" 
                    borderBottomWidth={1} 
                    borderColor="$borderColor"
                    gap="$1"
                >
                    <Text fontSize={20} fontWeight="bold" color="$color">
                        {espacio.name}
                    </Text>
                    <Text fontSize={14} color="$colorMuted">
                        📍 {espacio.city || 'Desconocido'}, {espacio.country || 'Ecuador'}
                    </Text>
                </YStack>

                <YStack flex={1}>
                    <LeafletMap
                        espacioLocation={{ lat: espacio.latitude, lng: espacio.longitude }}
                        userLocation={userLoc || undefined}
                        readOnly={true}
                    />
                </YStack>
            </YStack>
        </Theme>
    );
}