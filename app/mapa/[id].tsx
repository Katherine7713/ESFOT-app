import { supabase } from '@/shared/api/supabase';
import { espacios } from '@/types/espacio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, TouchableOpacity, StyleSheet, Platform, StatusBar } from 'react-native';
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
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
                    <Text color="#1d118bf1" fontWeight="600" marginTop="$2" fontSize={16}>Cargando espacio...</Text>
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
            <YStack flex={1} backgroundColor="$background">
                {/* Botón flotante para regresar sobre la imagen */}
                <TouchableOpacity 
                    onPress={() => router.back()} 
                    style={styles.botonRegresar}
                >
                    <Ionicons name="arrow-back" size={24} color="#1d118bf1" />
                </TouchableOpacity>

                <ScrollView backgroundColor="transparent" flex={1} bounces={false}>
                    <Image 
                        source={{ uri: espacio.photo_uri || "https://via.placeholder.com/350" }} 
                        style={{ width: '100%', height: 380, resizeMode: 'cover' }} 
                    />
                    
                    {/* El YStack ahora es un contenedor con overflow hidden para que el gradiente respete los bordes */}
                    <YStack 
                        marginTop={-30} 
                        borderTopLeftRadius={40} 
                        borderTopRightRadius={40}
                        overflow="hidden"
                        shadowColor="#1d118bf1"
                        shadowOffset={{ width: 0, height: -4 }}
                        shadowOpacity={0.08}
                        shadowRadius={16}
                        elevation={5}
                    >
                        {/* El LinearGradient ahora vive EXCLUSIVAMENTE dentro de la tarjeta */}
                        <LinearGradient 
                            colors={["#a0c9f5", "#fac6c6"]} 
                            start={[0, 0]} 
                            end={[0, 1]}
                            style={{ padding: 24, paddingBottom: 60 }}
                        >
                            <YStack gap="$4">
                                <Text fontSize={26} fontWeight="800" color="#1d118bf1">
                                    {espacio.name}
                                </Text>
                                
                                <XStack justifyContent="space-between" alignItems="center" borderBottomWidth={1} borderBottomColor="rgba(29, 17, 139, 0.15)" paddingBottom="$3">
                                    <Text fontSize={15} color="#1d118bf1" fontWeight="600">
                                        📍 {espacio.city || 'Desconocido'}, {espacio.country || 'Ecuador'}
                                    </Text>
                                    <Text fontSize={13} color="rgba(29, 17, 139, 0.6)">
                                        {new Date(espacio.created_at).toLocaleDateString()}
                                    </Text>
                                </XStack>

                                <XStack gap="$3" flexWrap="wrap">
                                    {espacio.capacity && (
                                        <XStack backgroundColor="rgba(255, 255, 255, 0.6)" paddingVertical="$2" paddingHorizontal="$3" borderRadius="$3" borderWidth={1} borderColor="rgba(255, 255, 255, 0.8)">
                                            <Text fontSize={14} color="#1d118bf1">👥 Capacidad: <Text fontWeight="bold">{espacio.capacity} pers.</Text></Text>
                                        </XStack>
                                    )}
                                    <XStack backgroundColor={espacio.is_available ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)"} paddingVertical="$2" paddingHorizontal="$3" borderRadius="$3">
                                        <Text fontSize={13} fontWeight="700" color={espacio.is_available ? "#16a34a" : "#dc2626"}>
                                            {espacio.is_available ? "Disponible" : "Reservado"}
                                        </Text>
                                    </XStack>
                                </XStack>

                                {espacio.description && (
                                    <YStack gap="$1" marginTop="$2">
                                        <Text fontSize={16} fontWeight="800" color="#1d118bf1">Descripción</Text>
                                        <Text fontSize={15} color="rgba(29, 17, 139, 0.85)" lineHeight={22}>
                                            {espacio.description}
                                        </Text>
                                    </YStack>
                                )}
                                
                                {/* Botón Ver en Mapa */}
                                <Button 
                                    backgroundColor="#1A3A5C" 
                                    size="$5" 
                                    borderRadius="$3"
                                    marginTop="$4"
                                    pressStyle={{ opacity: 0.85 }}
                                    onPress={() => router.push({ pathname: '/mapa/[id]', params: { id: espacio.id } } as any)}
                                    icon={<Ionicons name="map-outline" size={20} color="white" />}
                                >
                                    <Text color="#FFFFFF" fontWeight="700" fontSize={18}>
                                        Ver ubicación en el Mapa
                                    </Text>
                                </Button>

                                {/* Botón Actualizar */}
                                <Button 
                                    backgroundColor="transparent"
                                    borderWidth={1.5}
                                    borderColor="#1A3A5C"
                                    size="$5" 
                                    borderRadius="$3"
                                    pressStyle={{ backgroundColor: "rgba(26, 58, 92, 0.08)" }}
                                    onPress={() => router.push({ pathname: '/editar/[id]', params: { id: espacio.id } } as any)}
                                    icon={<Ionicons name="create-outline" size={20} color="#1A3A5C" />}
                                >
                                    <Text color="#1A3A5C" fontWeight="700" fontSize={18}>
                                        Actualizar
                                    </Text>
                                </Button>
                            </YStack>
                        </LinearGradient>
                    </YStack>
                </ScrollView>
            </YStack>
        </Theme>
    );
}

const styles = StyleSheet.create({
    botonRegresar: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 20,
        left: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 5,
    }
});
