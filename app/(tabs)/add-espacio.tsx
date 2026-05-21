import LeafletMap from "@/components/LeafletMap";
import { useRouter } from "expo-router"; 
import { useEspacios } from "@/hooks/useEspacios";
import { supabase } from "@/shared/api/supabase";
import { globalStyles } from "@/styles/globalStyles";
import { CreateEspacioDto } from "@/types/espacio";
import { getCurrentLocation } from "@/utils/location";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { LinearGradient } from "expo-linear-gradient"; 
import LottieView from "lottie-react-native";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Alert, Image, Modal, Platform, StatusBar, StyleSheet, View, TouchableOpacity } from "react-native";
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

export default function AddEspacio() {
    const router = useRouter(); 
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [capacity, setCapacity] = useState("");
    const [photo, setPhoto] = useState<string | null>(null);
    const [userId, setUserId] = useState("");
    const [locationData, setLocationData] = useState<LocationData | null>(null);
    const [showMap, setShowMap] = useState(false);
    const [tempCoords, setTempCoords] = useState<{lat: number, lng: number} | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isWatchingLocation, setIsWatchingLocation] = useState(false);
    const watcherRef = useRef<{ stopWatching: () => void } | null>(null);

    const { addEspacio } = useEspacios(userId);
    const lottieRef = useRef<LottieView>(null);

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

    useEffect(() => {
        return () => {
            watcherRef.current?.stopWatching();
        };
    }, []);

    const handleGetCurrentLocation = async () => {
        try {
            const loc = await getCurrentLocation();
            setLocationData({
                latitude: loc.latitude,
                longitude: loc.longitude,
                city: loc.city,
                country: loc.country
            });
            Alert.alert("Éxito", "Ubicación obtenida correctamente.");
        } catch (error) {
            console.error("Error al obtener ubicación:", error);
            Alert.alert("Error", "No se pudo obtener la ubicación.");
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

    const handleAdd = async () => {
        if (!name || !photo || !userId) {
            Alert.alert("Campos incompletos", "Por favor ingresa al menos el nombre y la foto.");
            return;
        }
        
        if (!locationData) {
            Alert.alert("Falta ubicación", "Por favor obtén o selecciona la ubicación del espacio.");
            return;
        }

        try {
            setIsSubmitting(true);
            lottieRef.current?.play(); 

            const newEspacio: CreateEspacioDto = {
                name,
                description: description || null,
                photo_uri: photo,
                city: locationData.city,
                country: locationData.country,
                latitude: locationData.latitude,
                longitude: locationData.longitude,
                capacity: capacity ? parseInt(capacity, 10) : null,
                is_available: true,
                user_id: userId,
            };

            await addEspacio.mutateAsync(newEspacio);

            setName("");
            setDescription("");
            setCapacity("");
            setPhoto(null);
            setLocationData(null);

            Alert.alert("Éxito", "Espacio registrado correctamente 🎉");
        } catch (error) {
            console.error("Error al registrar espacio:", error);
            const message = error instanceof Error ? error.message : "Hubo un problem al registrar el espacio.";
            Alert.alert("Error", message);
        } finally {
            setIsSubmitting(false);
            lottieRef.current?.reset();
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
                <KeyboardAvoidingView style={{ flex : 1 }} behavior={Platform.OS === 'ios' ? 'padding' : "height"}>
                    <ScrollView style={styles.pantalla} flex={1}>
                        <View style={styles.cabecera}>
                            <TouchableOpacity onPress={() => router.back()} style={styles.botonSalir}>
                                <Ionicons name="log-out-outline" size={28} color="black" />
                            </TouchableOpacity>
                            <Text style={[globalStyles.title, { color: "#ffffff", textShadowColor: "#001c49", textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 15 }]}>
                                Crear espacio
                            </Text>
                        </View>

                        <YStack paddingHorizontal="$4" paddingBottom="$6" gap="$3">
                            
                            <Input
                                placeholder="Nombre del espacio"
                                value={name}
                                onChangeText={setName}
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

                            <XStack gap="$2">
                                <Input
                                    placeholder="Capacidad"
                                    value={capacity}
                                    onChangeText={setCapacity}
                                    keyboardType="numeric"
                                    flex={1}
                                    fontSize={16}
                                    borderRadius="$3"
                                />
                            </XStack>

                            <XStack gap="$2" marginTop="$2">
                                <Button 
                                    flex={1} 
                                    theme="blue" 
                                    onPress={pickImage}
                                    icon={<Ionicons name="images-outline" size={20} color="black" />}
                                >
                                    <Text color="black" fontWeight="700" fontSize={16}>
                                        Galería
                                    </Text>
                                </Button>
                                <Button 
                                    flex={1} 
                                    theme="alt1" 
                                    backgroundColor="#1A3A5C" 
                                    onPress={takePhoto}
                                    icon={<Ionicons name="camera-outline" size={20} color="white" />}
                                >
                                    <Text color="#FFFFFF" fontWeight="700" fontSize={16}>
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
                            
                            <YStack backgroundColor="$backgroundHover" padding="$3" borderRadius="$4" borderWidth={1} borderColor="$borderColor" marginTop="$2" gap="$2">
                                <XStack alignItems="center" gap="$2">
                                    <Ionicons name="location-sharp" size={24} color="#EF4444" />
                                    <Text fontWeight="bold" fontSize={16} color="$color">Ubicación</Text>
                                </XStack>
                                
                                <Text color="$colorMuted">
                                    {isWatchingLocation ? (
                                        "📍 Transmitiendo ubicación en tiempo real..."
                                    ) : locationData ? (
                                        `📍 ${locationData.city ? locationData.city + ', ' : ''}${locationData.country || 'Coordenadas seleccionadas'}`
                                    ) : (
                                        "Ninguna ubicación seleccionada"
                                    )}
                                </Text>

                                <XStack gap="$2" marginTop="$2">
                                    <Button 
                                        flex={1} 
                                        theme="blue" 
                                        onPress={handleGetCurrentLocation} 
                                        disabled={isWatchingLocation}
                                        icon={<Ionicons name="location-outline" size={20} color="black" />}
                                    >
                                        <Text color="black" fontWeight="700" fontSize={16}>
                                            Ubicación actual
                                        </Text>
                                    </Button>
                                </XStack>
                                <XStack gap="$2" marginTop="$2">
                                    <Button 
                                        flex={1} 
                                        backgroundColor="#1A3A5C" 
                                        onPress={() => setShowMap(true)} 
                                        disabled={isWatchingLocation}
                                        icon={<Ionicons name="map-outline" size={20} color="white" />}
                                    >
                                        <Text color="#FFFFFF" fontWeight="700" fontSize={16}>
                                            Seleccionar mapa
                                        </Text>
                                    </Button>
                                </XStack>
                            </YStack>

                            <YStack marginTop="$4" alignItems="center" width="100%">
                                <Button
                                    backgroundColor="#1A3A5C"
                                    width="100%"
                                    size="$5"
                                    onPress={handleAdd}
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? "" : (
                                        <Text color="#FFFFFF" fontWeight="700" fontSize={18}>
                                            Registrar Espacio
                                        </Text>)}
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
                </KeyboardAvoidingView>
            </LinearGradient>
        </Theme>
    );
}

const styles = StyleSheet.create({
    pantalla: {
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
    },
    cabecera: { 
        paddingHorizontal: 24,
        marginTop: 20,
        marginBottom: 20,
    },
    botonSalir: {
        padding: 4,
    }
});