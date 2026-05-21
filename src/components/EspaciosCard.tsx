import { espacios } from "@/types/espacio";
import { useRouter } from "expo-router";
import React from "react";
import { Image, Text, TouchableOpacity, View, StyleSheet, Animated } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { Ionicons } from "@expo/vector-icons";

export default function EspaciosCard({
    item,
    onDelete,
    index,
    scrollX,
    anchoTarjeta,
}: {
    item: espacios;
    onDelete: (id: string) => void;
    index: number;
    scrollX: Animated.Value;
    anchoTarjeta: number;
}) {
    const router = useRouter();
    if (!item) return null;

    const inputRange = [
        (index - 1) * anchoTarjeta,
        index * anchoTarjeta,
        (index + 1) * anchoTarjeta,
    ];

    const translateY = scrollX.interpolate({
        inputRange,
        outputRange: [60, 0, 60],
        extrapolate: "clamp",
    });

    const rotate = scrollX.interpolate({
        inputRange,
        outputRange: ["-12deg", "0deg", "12deg"],
        extrapolate: "clamp",
    });

    const scale = scrollX.interpolate({
        inputRange,
        outputRange: [0.9, 1, 0.9],
        extrapolate: "clamp",
    });

    const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.5, 1, 0.5],
        extrapolate: "clamp",
    });

    const renderRightActions = () => (
        <View style={styles.contenedorEliminar}>
            <Ionicons name="trash-outline" size={24} color="#FFFFFF" />
        </View>
    );

    return (
        <Animated.View 
            style={{ 
                width: anchoTarjeta, 
                opacity,
                transform: [
                    { translateY },
                    { rotate },
                    { scale }
                ]
            }}
        >
            <Swipeable
                renderRightActions={renderRightActions}
                onSwipeableOpen={() => onDelete(item?.id)}
            >
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => router.push({ pathname: '/espacios/[id]', params: { id: item.id } })}
                    style={styles.tarjeta}
                >
                    <View style={styles.contenedorImagen}>
                        <Image
                            source={{ uri: item.photo_uri || "https://via.placeholder.com/300" }}
                            style={styles.imagen}
                            resizeMode="cover"
                        />
                    </View>

                    <View style={styles.infoContenedor}>
                        <Text style={styles.titulo} numberOfLines={1}>
                            {item.name || "Sin nombre"}
                        </Text>
                        <Text style={styles.subtitulo} numberOfLines={1}>
                            {item.city || "Ciudad no especificada"}
                        </Text>
                    </View>
                </TouchableOpacity>
            </Swipeable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    tarjeta: {
        marginHorizontal: 8,
        padding: 8,
        backgroundColor: "rgba(255, 255, 255, 0.5)",
        borderRadius: 34,
        borderWidth: 1.5,
        borderColor: "rgba(255, 255, 255, 0.65)",
        shadowColor: "#1d118bf1",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },
    contenedorImagen: {
        position: "relative",
        borderRadius: 26,
        overflow: "hidden",
    },
    imagen: {
        width: "100%",
        height: 190,
    },
    iconoFlotante: {
        position: "absolute",
        top: 10,
        right: 10,
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 1)",
    },
    infoContenedor: {
        paddingHorizontal: 6,
        paddingTop: 10,
        paddingBottom: 4,
        alignItems: "center",
    },
    titulo: {
        fontSize: 16,
        fontWeight: "800",
        color: "#1d118bf1",
        letterSpacing: 0.2,
    },
    subtitulo: {
        fontSize: 12,
        fontWeight: "600",
        color: "#f472b6",
        marginTop: 2,
    },
    contenedorEliminar: {
        backgroundColor: "#EF4444",
        justifyContent: "center",
        alignItems: "center",
        width: 70,
        borderRadius: 24,
        marginRight: 8,
    },
});