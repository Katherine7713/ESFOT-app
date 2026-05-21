import * as Location from "expo-location";

export const getCurrentLocation = async () => {
    const providerStatus = await Location.getProviderStatusAsync();
    if (!providerStatus.locationServicesEnabled) {
        throw new Error("El servicio de ubicación (GPS) está desactivado en el dispositivo.");
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
        throw new Error("Permiso de ubicación denegado");
    }

    const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
    });

    const reverse = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
    });

    return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        city: reverse[0]?.city || null,
        country: reverse[0]?.country || null,
    };
};

export const watchUserLocation = (
    onLocationUpdate: (loc: { latitude: number; longitude: number }) => void,
    onError?: (error: any) => void
) => {
    let subscription: Location.LocationSubscription | null = null;

    const startWatching = async () => {
        try {
            const providerStatus = await Location.getProviderStatusAsync();
            if (!providerStatus.locationServicesEnabled) {
                onError?.(new Error("El servicio de ubicación (GPS) está desactivado."));
                return;
            }

            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                onError?.(new Error("Permiso de ubicación denegado"));
                return;
            }

            subscription = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.Balanced,
                    timeInterval: 3000,
                    distanceInterval: 5,
                },
                (location) => {
                    onLocationUpdate({
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                    });
                }
            );
        } catch (err) {
            onError?.(err);
        }
    };

    const stopWatching = () => {
        if (subscription) {
            subscription.remove();
            subscription = null;
        }
    };

    return { startWatching, stopWatching };
};