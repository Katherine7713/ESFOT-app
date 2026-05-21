import { useLogin } from "@/features/auth/model/useLogin";
import { supabase } from "@/shared/api/supabase";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { useForm } from "@tanstack/react-form";
import * as QueryParams from "expo-auth-session/build/QueryParams";
import { Link, router } from "expo-router";
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

WebBrowser.maybeCompleteAuthSession();

// Cargamos `makeRedirectUri` dinámicamente para evitar errores
// en entornos donde `expo-auth-session` no está instalado.
let makeRedirectUri: (opts?: any) => string;
try {
    makeRedirectUri = require("expo-auth-session").makeRedirectUri;
} catch (e) {
    makeRedirectUri = () => "";
}

export const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const login = useLogin();

    const form = useForm({
        defaultValues: {
            email: '',
            password: '',
        },
    })
    
    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Campos requeridos", "Completa email y contraseña.");
            return;
        }
        try {
            await login.mutateAsync({ email, password });
        } catch (err: any) {
            Alert.alert("Error", err.message ?? "Credenciales incorrectas.");
        }

        form.reset();
    }

    const handleGoogleLogin = async () => {
        try {
            const redirectUrl = makeRedirectUri({ scheme: "esfot" });

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: redirectUrl,
                    queryParams: {
                        prompt: "select_account",
                    },
                },
            }as any);

            if (error) {
                Alert.alert(
                "Error",
                error.message ?? "No se pudo iniciar Google OAuth",
                );
                return;
            }

            const url = (data as any)?.url;
            if (!url) {
                Alert.alert("Error", "No se pudo obtener la URL de autorización.");
                return;
            }

            const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

            if (res.type === 'success') {
                const callbackUrl = res.url;
                const parsedUrl = callbackUrl.includes("#")
                ? callbackUrl.replace("#", "?")
                : callbackUrl;
                const { params } = QueryParams.getQueryParams(parsedUrl);

                if (params?.access_token && params?.refresh_token) {
                await supabase.auth.setSession({
                    access_token: params.access_token,
                    refresh_token: params.refresh_token,
                });
                }
            } else if (res.type === "dismiss") {
                Alert.alert("Cancelado", "Flujo de Google cancelado.");
            }
        } catch (err: any) {
            Alert.alert("Error", err.message ?? "Error en OAuth de Google.");
        }
    };

    return (
        <KeyboardAvoidingView style={{ flex : 1 }} behavior={Platform.OS === 'ios' ? 'padding' : "height"}>
            <ScrollView contentContainerStyle={styles.contenedor}
            keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <Image
                        source={require('../../../../assets/images/logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                    <Text style={styles.headerT}>Iniciar Sesión</Text>
                    <Text style={styles.headerS}>ESFOT</Text>
                </View>
                <View style={styles.form}>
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
                            <Input
                                label="Correo Electrónico"
                                placeholder="Ingresa tu correo"
                                value={field.state.value}
                                onChangeText={(text) => {
                                    field.handleChange(text);
                                    setEmail(text);
                                }}
                                keyboardType="email-address"
                                error={field.state.meta.errors[0]?.toString()}
                            />
                        )}
                    </form.Field>

                    <form.Field
                        name="password"
                        validators={{
                            onChange: ({ value }) => {
                                const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_+\-*/\[\]]).{12,}$/;
                                if (!passwordRegex.test(value)) {
                                    return "Debe incluir al menos una mayúscula y un carácter especial";
                                }
                                return undefined;
                            },
                        }}
                    >
                        {(field) => (
                            <Input
                                label="Contraseña"
                                placeholder="Ingresa tu contraseña"
                                value={field.state.value}
                                onChangeText={(text) => {
                                    field.handleChange(text);
                                    setPassword(text);
                                }}
                                secureTextEntry
                                error={field.state.meta.errors[0]?.toString()}
                            />
                        )}
                    </form.Field>
                    <TouchableOpacity
                        onPress={() => router.push("../(auth)/forgot-password")}
                        style={{ alignSelf: "flex-end", marginTop: 4}}
                    >
                        <Text style={styles.link}>¿Olvidaste tu contraseña?</Text>
                    </TouchableOpacity>

                    <Button
                        label="Iniciar Sesión"
                        onPress={handleLogin}
                        isLoading={login.isPending}
                    />

                    <View style={styles.dContenedor}>
                        <View style={styles.l} />
                        <Text style={styles.text}>o ingresa con</Text>
                        <View style={styles.l} />
                    </View>

                    <Button
                        label="   Continuar con Google"
                        onPress={handleGoogleLogin}
                        icon={
                            <Image
                                source={require('../../../../assets/images/google.png')}
                                style={{ width: 20, height: 20 }}
                            />
                        }
                    />
                </View>
                <View style={styles.footer}>
                    <Text style={styles.footerText}>¿No tienes una cuenta? </Text>
                    <Link href="../(auth)/register" asChild>
                    <TouchableOpacity>
                        <Text style={styles.link}>Regístrate aquí</Text>
                    </TouchableOpacity>
                    </Link>
                </View>
            </ScrollView>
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
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
    footerText: { fontSize: 14, color: '#666666' },
    link: { fontSize: 14, color: '#007AFF', fontWeight: '600' },
    dContenedor: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
    l: { flex: 1, height: 1, backgroundColor: '#E0E0E0' },
    text: { marginHorizontal: 10, color: '#888888', fontSize: 13 },
});