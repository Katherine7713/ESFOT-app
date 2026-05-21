import LeafletMap from "@/components/LeafletMap";
import { useEspacios } from "@/hooks/useEspacios";
import { supabase } from "@/shared/api/supabase";
import { globalStyles } from "@/styles/globalStyles";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router"; // Agregado useRouter opcional para navegación
import { useEffect, useState } from "react";
import { Alert, Image, Modal, Platform, TouchableOpacity } from "react-native";
import {
    Button,
    Input,
    ScrollView,
    Text,
    TextArea,
    Theme,
    XStack,
    YStack
} from "tamagui";

interface LocationData {
    latitude: number;
    longitude: number;
    city: string | null;
    country: string | null;
}

export default function Editar() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    
    const [userId, setUserId] = useState("");
    const [nombre, setNombre] = useState("");
    const [description, setDescription] = useState("");
    const [capacity, setCapacity] = useState("");
    const [photo, setPhoto] = useState<string | null>(null);
    const [locationData, setLocationData] = useState<LocationData | null>(null);

    const [showMap, setShowMap] = useState(false);
    const [tempCoords, setTempCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { espaciosQuery, updateEspacio } = useEspacios(userId);

    useEffect(() => {
        const getUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUserId(data.user?.id ?? "");
        };
        getUser();
    }, []);

    useEffect(() => {
        (async () => {
            await ImagePicker.requestMediaLibraryPermissionsAsync();
            await ImagePicker.requestCameraPermissionsAsync();
        })();
    }, []);

    useEffect(() => {
        const espacio = espaciosQuery.data?.find((e) => e.id === id);

        if (espacio) {
            setNombre(espacio.name);
            setDescription(espacio.description ?? "");
            setCapacity(espacio.capacity ? String(espacio.capacity) : "");
            setPhoto(espacio.photo_uri ?? null);
            
            if (espacio.latitude && espacio.longitude) {
                setLocationData({
                    latitude: espacio.latitude,
                    longitude: espacio.longitude,
                    city: espacio.city ?? null,
                    country: espacio.country ?? null,
                });
            }
        }
    }, [espaciosQuery.data, id]);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            setPhoto(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();

        if (permission.status !== "granted") {
            Alert.alert("Permiso denegado", "Se necesitan permisos de cámara.");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 1,
        });

        if (!result.canceled) {
            setPhoto(result.assets[0].uri);
        }
    };

    const handleConfirmMapLocation = async () => {
        if (!tempCoords) {
            setShowMap(false);
            return;
        }

        try {
            const reverse = await Location.reverseGeocodeAsync({
                latitude: tempCoords.lat,
                longitude: tempCoords.lng,
            });

            setLocationData({
                latitude: tempCoords.lat,
                longitude: tempCoords.lng,
                city: reverse[0]?.city || null,
                country: reverse[0]?.country || null,
            });
            setShowMap(false);
        } catch {
            Alert.alert("Error", "No se pudo obtener información de la ubicación.");
            setShowMap(false);
        }
    };

    const actualizar = async () => {
        if (!nombre || !photo) {
            Alert.alert("Campos incompletos", "Por favor ingresa al menos el nombre y la foto.");
            return;
        }

        if (!locationData) {
            Alert.alert("Falta ubicación", "Por favor selecciona la ubicación del espacio.");
            return;
        }

        try {
            setIsSubmitting(true);
            
            await updateEspacio.mutateAsync({
                id: String(id),
                data: {
                    name: nombre,
                    description: description || null,
                    photo_uri: photo,
                    capacity: capacity ? parseInt(capacity, 10) : null,
                    latitude: locationData.latitude,
                    longitude: locationData.longitude,
                    city: locationData.city,
                    country: locationData.country,
                },
            });

            Alert.alert("Éxito", "Espacio actualizado correctamente 🎉", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (error) {
            console.error("Error al actualizar espacio:", error);
            const message = error instanceof Error ? error.message : "Hubo un problema al actualizar.";
            Alert.alert("Error", message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Theme name="light">
            <LinearGradient 
                colors={["#a0c9f5", "#fac6c6"]} 
                start={[0, 0]} 
                end={[0, 1]}
                style={{ flex: 1 }}
            >
                <ScrollView backgroundColor="transparent" flex={1}>
                    <XStack 
                        alignItems="center" 
                        gap="$2" 
                        paddingHorizontal="$4" 
                        marginTop={Platform.OS === 'ios' ? 0 : 20} 
                        marginBottom={10}
                    >
                        <TouchableOpacity 
                            onPress={() => router.back()}
                            style={{ padding: 9,  }}
                        >
                            <Ionicons name="arrow-back" size={24} color="#222324" />
                        </TouchableOpacity>

                        <Text style={[globalStyles.title, { marginTop: 35, color: "#ffffff", textShadowColor: "#001c49", textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 15  }]}>
                            Editar Espacio
                        </Text>
                    </XStack>

                    <YStack padding="$4" gap="$3">
                        
                        <Input
                            placeholder="Nombre del espacio"
                            value={nombre}
                            onChangeText={setNombre}
                            fontSize={16}
                            borderRadius="$3"
                        />

                        <TextArea
                            placeholder="Descripción del espacio"
                            value={description}
                            onChangeText={setDescription}
                            fontSize={16}
                            borderRadius="$3"
                        />

                        <Input
                            placeholder="Capacidad"
                            value={capacity}
                            onChangeText={setCapacity}
                            keyboardType="numeric"
                            fontSize={16}
                            borderRadius="$3"
                        />

                        {/* Selector de imágenes */}
                        <XStack gap="$2" marginTop="$2">
                            <Button flex={1} theme="blue" onPress={pickImage}>
                                Galería
                            </Button>
                            <Button flex={1} theme="alt1" backgroundColor="#1A3A5C" onPress={takePhoto}>
                                <Text color="#FFFFFF" fontWeight="700" fontSize={18}>
                                    Cámara
                                </Text>
                            </Button>
                        </XStack>

                        {photo && (
                            <Image
                                source={{ uri: photo }}
                                style={{ height: 180, borderRadius: 12, marginTop: 10, width: "100%" }}
                            />
                        )}

                        <YStack 
                            backgroundColor="$backgroundHover" 
                            padding="$3" 
                            borderRadius="$4" 
                            borderWidth={1} 
                            borderColor="$borderColor" 
                            marginTop="$2" 
                            gap="$2"
                        >
                            <Text fontWeight="bold" fontSize={16} color="$color">Ubicación</Text>
                            
                            <Text color="$colorMuted">
                                {locationData ? (
                                    `📍 ${locationData.city ? locationData.city + ', ' : ''}${locationData.country || 'Coordenadas seleccionadas'}`
                                ) : (
                                    "Ninguna ubicación seleccionada"
                                )}
                            </Text>

                            <XStack gap="$2" marginTop="$2">
                                <Button flex={1} backgroundColor="#1A3A5C" onPress={() => setShowMap(true)}>
                                    <Text color="#FFFFFF" fontWeight="700" fontSize={17}>
                                        Cambiar ubicación en mapa
                                    </Text>
                                </Button>
                            </XStack>
                        </YStack>

                        <YStack marginTop="$4" alignItems="center" width="100%">
                            <Button
                                backgroundColor="#1A3A5C"
                                width="100%"
                                size="$5"
                                onPress={actualizar}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <Text color="#FFFFFF" fontWeight="700" fontSize={18}>Guardando...</Text>
                                ) : (
                                    <Text color="#FFFFFF" fontWeight="700" fontSize={18}>
                                        Guardar Cambios
                                    </Text>
                                )}
                            </Button>
                        </YStack>

                    </YStack>
                </ScrollView>

                <Modal visible={showMap} animationType="slide">
                    <YStack flex={1} backgroundColor="$background">
                        <XStack
                            justifyContent="space-between"
                            alignItems="center"
                            paddingHorizontal="$4"
                            paddingTop="$6"
                            paddingBottom="$3"
                            borderBottomWidth={1}
                            borderColor="$borderColor"
                        >
                            <Button size="$3" chromeless onPress={() => setShowMap(false)}>
                                Cancelar
                            </Button>
                            <Text fontWeight="bold" fontSize={16}>Elige la ubicación</Text>
                            <Button size="$3" chromeless theme="blue" onPress={handleConfirmMapLocation}>
                                Confirmar
                            </Button>
                        </XStack>

                        <YStack flex={1}>
                            <LeafletMap
                                readOnly={false}
                                onLocationSelect={(loc) => setTempCoords(loc)}
                            />
                        </YStack>
                    </YStack>
                </Modal>
            </LinearGradient>
        </Theme>
    );
}
