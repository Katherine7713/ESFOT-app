import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface Location {
    lat: number;
    lng: number;
}

interface LeafletMapProps {
    espacioLocation?: Location;
    userLocation?: Location;
    location?: Location;
    readOnly?: boolean;
    onLocationSelect?: (loc: Location) => void;
}

export default function LeafletMap({ espacioLocation, userLocation, location, readOnly = false, onLocationSelect }: LeafletMapProps) {
    const webviewRef = useRef<WebView>(null);

    const defaultLat = espacioLocation?.lat ?? location?.lat ?? -0.2298500;
    const defaultLng = espacioLocation?.lng ?? location?.lng ?? -78.5249500;

    const userLat = userLocation?.lat ?? null;
    const userLng = userLocation?.lng ?? null;

    useEffect(() => {
        if (webviewRef.current) {
            const jsCode = `
                if (typeof updateMapPositions === 'function') {
                    updateMapPositions(${defaultLat}, ${defaultLng}, ${userLat}, ${userLng});
                }
            `;
            webviewRef.current.injectJavaScript(jsCode);
        }
    }, [defaultLat, defaultLng, userLat, userLng])


    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
            body { padding: 0; margin: 0; }
            html, body, #map { height: 100%; width: 100vw; }
        </style>
        </head>
        <body>
        <div id="map"></div>
        <script>
            var map = L.map('map').setView([${defaultLat}, ${defaultLng}], 16);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
            }).addTo(map);

            var targetMarker = L.marker([${defaultLat}, ${defaultLng}]).addTo(map);
            var userMarker = null;
            var routeLine = null;
            
            function updateMapPositions(tLat, tLng, uLat, uLng) {
                targetMarker.setLatLng([tLat, tLng]);
                
            if (uLat && uLng) {
                    var userIcon = L.divIcon({ className: 'user-icon', iconSize: [14, 14] });
                    if (!userMarker) {
                        userMarker = L.marker([uLat, uLng], { icon: userIcon }).addTo(map);
                    } else {
                        userMarker.setLatLng([uLat, uLng]);
                    }

                    // Trazar línea de ruta simple entre usuario y el espacio
                    if (routeLine) {
                        routeLine.setLatLngs([[uLat, uLng], [tLat, tLng]]);
                    } else {
                        routeLine = L.polyline([[uLat, uLng], [tLat, tLng]], { color: '#1A3A5C', weight: 4, dashArray: '5, 10' }).addTo(map);
                    }

                    // Ajustar la vista para que entren ambos marcadores
                    var group = new L.featureGroup([targetMarker, userMarker]);
                    map.fitBounds(group.getBounds().pad(0.2));
                } else {
                    if (userMarker) { map.removeLayer(userMarker); userMarker = null; }
                    if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
                    map.setView([tLat, tLng], 15);
                }
            }
            updateMapPositions(${defaultLat}, ${defaultLng}, ${userLat}, ${userLng});

            var isReadOnly = ${readOnly};
            if (!isReadOnly) {
                map.on('click', function(e) {
                    targetMarker.setLatLng(e.latlng);
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        lat: e.latlng.lat,
                        lng: e.latlng.lng
                    }));
                });
            }
        </script>
        </body>
        </html>
    `;

    return (
        <View style={styles.container}>
        <WebView
            ref={webviewRef}
            source={{ html: htmlContent }}
            style={styles.webview}
            onMessage={(event) => {
            if (onLocationSelect) {
                try {
                const data = JSON.parse(event.nativeEvent.data);
                onLocationSelect(data);
                } catch (e) {
                console.error(e);
                }
            }
            }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
        />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        height: 250,
        borderRadius: 12,
        overflow: 'hidden',
    },
    webview: {
        flex: 1,
    },
});