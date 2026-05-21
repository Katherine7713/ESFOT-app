import EspaciosCard from "@/components/EspaciosCard";
import { useEspacios } from "@/hooks/useEspacios";
import { supabase } from "@/shared/api/supabase";
import { globalStyles } from "@/styles/globalStyles";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import { useEffect, useRef, useState } from "react";
import { Animated, FlatList, Platform, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View, Dimensions } from "react-native";
import { Button } from "tamagui";
import MapView, { Marker } from "react-native-maps";

const { width } = Dimensions.get("window");
const ANCHO_TARJETA = width * 0.52; 
const ESPACIADO_LATERAL = (width - ANCHO_TARJETA) / 2;

export default function Home() {
    const router = useRouter(); 
    const lottieRef = useRef<LottieView>(null); 
    const mapRef = useRef<MapView>(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scrollX = useRef(new Animated.Value(0)).current;
    const [userId, setUserId] = useState("");
    const [showText, setShowText] = useState(false);
    const [espacios, setEspacios] = useState<any[]>([]);

    useEffect(() => {
        const getUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUserId(data.user?.id || "");
        };
        getUser();
    }, []);

    const { espaciosQuery, deleteEspacio } = useEspacios(userId);

    useEffect(() => {
        if (espaciosQuery.data) {
            setEspacios(espaciosQuery.data);
        }
    }, [espaciosQuery.data]);

    const handleDelete = (id: string) => {
        deleteEspacio.mutate(id);
    };

    const handlePress = () => {
        lottieRef.current?.reset();
        lottieRef.current?.play();
        
        setShowText(true);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
        }).start();

        setTimeout(() => {
            router.push("/add-espacio"); 
            
            setTimeout(() => {
                setShowText(false);
                fadeAnim.setValue(0);
            }, 500);
        }, 600); 
    };

    const handleSignOut = async () => {
        try {
            await supabase.auth.signOut();
            router.replace("/(auth)/login");
        } catch (error) {
            console.error("Error al salir:", error);
        }
    };

    const laVistaCambio = useRef(({ viewableItems }: { viewableItems: any[] }) => {
        if (viewableItems.length > 0) {
            const itemEnFoco = viewableItems[0].item;
            if (itemEnFoco && itemEnFoco.latitude && itemEnFoco.longitude) {
                mapRef.current?.animateToRegion({
                    latitude: Number(itemEnFoco.latitude),
                    longitude: Number(itemEnFoco.longitude),
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }, 600);
            }
        }
    }).current;

    const configuracionVista = useRef({
        viewAreaCoveragePercentThreshold: 50
    }).current;

    return (
        <LinearGradient 
            colors={["#a0c9f5", "#fac6c6"]} 
            start={[0, 0]} 
            end={[0, 1]}
            style={{ flex: 1 }}
        >
            <SafeAreaView style={styles.pantalla}>
                <View style={styles.contenedorContenido}>
                    <View style={styles.cabecera}>
                        <Text style={[ globalStyles.title, { color: "#1d118bf1", textShadowColor: "#f8b4b4", textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 15 }]}>
                            Mis espacios
                        </Text>
                        
                        <TouchableOpacity onPress={handleSignOut} style={styles.botonSalir}>
                            <Ionicons name="log-out-outline" size={28} color="black" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.contenedorMapa}>
                        <MapView
                            ref={mapRef}
                            style={styles.mapa}
                            initialRegion={{
                                latitude: espacios[0]?.latitude ? Number(espacios[0].latitude) : -0.1807,
                                longitude: espacios[0]?.longitude ? Number(espacios[0].longitude) : -78.4678,
                                latitudeDelta: 0.05,
                                longitudeDelta: 0.05,
                            }}
                        >
                            {espacios.map((espacio) => (
                                espacio.latitude && espacio.longitude && (
                                    <Marker
                                        key={espacio.id}
                                        coordinate={{
                                            latitude: Number(espacio.latitude),
                                            longitude: Number(espacio.longitude),
                                        }}
                                        title={espacio.name}
                                        description={espacio.city}
                                        pinColor="#1d118bf1"
                                    />
                                )
                            ))}
                        </MapView>
                    </View>

                    <View style={styles.contenedorEstructura}>
                        <Animated.FlatList
                            data={espacios}
                            keyExtractor={(item) => item.id}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{
                                paddingHorizontal: ESPACIADO_LATERAL,
                                height: 360,
                                alignItems: "flex-end",
                                paddingBottom: 20,
                            }}
                            decelerationRate={Platform.OS === 'ios' ? 0 : 0.98}
                            snapToInterval={ANCHO_TARJETA}
                            snapToAlignment="center"
                            bounces={false}
                            onScroll={Animated.event(
                                [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                                { useNativeDriver: true }
                            )}
                            scrollEventThrottle={16}
                            onViewableItemsChanged={laVistaCambio}
                            viewabilityConfig={configuracionVista}
                            renderItem={({ item, index }) => (
                                <EspaciosCard 
                                    item={item} 
                                    onDelete={handleDelete} 
                                    index={index}
                                    scrollX={scrollX}
                                    anchoTarjeta={ANCHO_TARJETA}
                                />
                            )}
                        />
                        
                        <View style={styles.anilloFondo} pointerEvents="none" />
                    </View>

                    <View style={styles.contenedorFlotante}>
                        {showText && (
                            <Animated.Text style={[styles.textoAccion, { opacity: fadeAnim }]}>
                                Añadir espacio
                            </Animated.Text>
                        )}
                        <Button
                            circular
                            size="$5"
                            backgroundColor="transparent"
                            borderWidth={0}
                            onPress={handlePress} 
                            pressStyle={{
                                backgroundColor: "rgba(129, 140, 248, 0.1)",
                            }}
                            icon={
                                <LottieView
                                    ref={lottieRef}
                                    source={require('../../assets/images/Blue Button.json')} 
                                    style={{ width: 65, height: 65 }}
                                    loop={false}
                                    autoPlay={false}
                                />
                            }
                        />
                    </View>
                </View>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    pantalla: {
        flex: 1,
        backgroundColor: "transparent",
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
    },
    contenedorContenido: {
        flex: 1,
    },
    cabecera: { 
        flexDirection: "row", 
        justifyContent: "space-between", 
        alignItems: "center",
        marginTop: 10,
        marginBottom: 10,
        paddingHorizontal: 24,
    },
    botonSalir: {
        padding: 4,
    },
    contenedorMapa: {
        height: 220,
        marginHorizontal: 24,
        borderRadius: 32,
        overflow: "hidden",
        borderWidth: 1.5,
        borderColor: "rgba(255, 255, 255, 0.5)",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    mapa: {
        width: "100%",
        height: "100%",
    },
    contenedorEstructura: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
    },
    anilloFondo: {
        position: "absolute",
        bottom: -width * 0.85,
        width: width * 1.6,
        height: width * 1.6,
        borderRadius: width * 0.8,
        borderWidth: 3,
        borderColor: "rgba(29, 17, 139, 0.1)",
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        zIndex: -1,
    },
    contenedorFlotante: {
        position: "absolute",
        bottom: 40,
        right: 20,
        flexDirection: "row",
        alignItems: "center",
    },
    textoAccion: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1d4ed8",
        marginRight: 10,
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
});