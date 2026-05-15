import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
} from "react-native";

export default function HomeScreen() {

  return (
    <View style={styles.container}>

      <Image
        source={require("@/assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.title}>
        ESFOTGO
      </Text>

      <Text style={styles.subtitle}>
        Sistema de Geolocalización y Gestión
        de Espacios Físicos ESFOT
      </Text>

      <View style={styles.card}>

        <Text style={styles.cardTitle}>
          Inicio Correcto
        </Text>

        <Text style={styles.cardText}>
          La aplicación se inició correctamente
          con Expo + Supabase + TanStack Form.
        </Text>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F4F6F8",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  logo: {
    width: 180,
    height: 100,
    marginBottom: 20,
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#001F3F",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    color: "#5C6B73",
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 20,
  },

  card: {
    width: "100%",
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#3c8dbc",
    marginBottom: 10,
  },

  cardText: {
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
  },

});