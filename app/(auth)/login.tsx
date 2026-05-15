import { supabase } from "@/src/api/supabase";
import { useForm } from "@tanstack/react-form";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function LoginScrren() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const form = useForm({
        defaultValues: {
            email: '',
            password: '',
        },
    });
    
    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Por favor ingresa tu correo y contraseña.');
            return;
        }

        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });

            if (error) {
                Alert.alert('Error de acceso', error.message);
                return;
            }

            try {
                router.replace('/(tabs)');
            } catch (navErr) {}
        } catch (err) {
            Alert.alert('Error', 'Ocurrió un error al iniciar sesión.');
        } finally {
            setLoading(false);
        }

        setEmail('');
        setPassword('');

        form.reset();
    }

    return (
        <KeyboardAvoidingView style={{ flex : 1 }} behavior={Platform.OS === 'ios' ? 'padding' : "height"}>
            <View style={styles.contenedor}>
                <View style={styles.header}>
                    <Image
                        source={require('../../assets/images/logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                    <Text style={styles.headerT}>Iniciar Sesión</Text>
                    <Text style={styles.headerS}>ESFOT</Text>
                </View>
                <View style={styles.form}>
                    <Text style={styles.label}>Correo Electrónico</Text>
                    <form.Field
                        name="email"
                        validators={{
                            onChange: ({ value }) => {
                                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                                    return "Correo inválido";
                                }
                                return undefined;
                            },
                        }}
                    >
                        {(field) => (
                            <>
                                <TextInput
                                    style={styles.text}
                                    placeholder="Ingresa tu correo"
                                    value={field.state.value}
                                    onChangeText={(text) => {
                                        field.handleChange(text);
                                        setEmail(text);
                                    }}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </>
                        )}
                    </form.Field>
                    <Text style={styles.label}>Contraseña</Text>
                    <form.Field
                        name="password"
                        validators={{
                            onChange: ({ value }) => {
                                if ( value.length < 12) {
                                    return "Debe tener mínimo 12 caracteres";
                                }
                                return undefined;
                            },
                        }}
                    >
                        {(field) => (
                            <>
                                <TextInput
                                    style={styles.text}
                                    placeholder="Ingresa tu contraseña"
                                    value={field.state.value}
                                    onChangeText={(text) => {
                                        field.handleChange(text);
                                        setPassword(text);
                                    }}
                                    secureTextEntry
                                />
                                {
                                    field.state.meta.errors.length > 0 && (
                                        <Text style={styles.error}>{field.state.meta.errors[0]}</Text>
                                    )
                                }
                            </>
                        )}
                    </form.Field>
                    <TouchableOpacity style={[styles.btn, loading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Iniciar Sesión</Text>}
                    </TouchableOpacity>
                </View>
                <View style={styles.footer}>
                    <Text style={styles.footerText}>¿No tienes una cuenta? </Text>
                    <Link href="/(auth)/registro" asChild>
                    <TouchableOpacity>
                        <Text style={styles.link}>Regístrate aquí</Text>
                    </TouchableOpacity>
                    </Link>
                </View>
            </View>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    contenedor: { flex: 1, padding: 20, justifyContent: "center", backgroundColor: "#ffffff"},
    header: { alignItems: "center", marginBottom: 30 },
    form: { gap: 12 },
    logo: { width: 150, height: 80, marginBottom: 10 },
    headerT: { fontSize: 20, fontWeight: '800', color: "#001F3F" },
    headerS: { fontSize: 14, color: "#80b5d3", fontWeight: '600', marginTop: 2, textAlign: 'center' },
    text: { width: '100%', borderWidth: 1, borderColor: "#3c8dbc", borderRadius: 10, padding: 15, backgroundColor: "#ffffff", marginVertical: 8, color: "#000000" },
    btn: { backgroundColor: "#3c8dbc", padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
    btnText: { color: "#ffffff", fontWeight: 'bold' },
    buttonDisabled: { opacity: 0.7 },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
    footerText: { fontSize: 14, color: '#666666' },
    link: { fontSize: 14, color: '#007AFF', fontWeight: '600' },
    label: { fontSize: 13, fontWeight: '600', color: '#4A4A4A', marginBottom: 8 },
    error: { color: "red", fontSize: 12, marginTop: -5}
});