import { useRegister } from "@/features/auth/model/useRegister";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { useForm } from "@tanstack/react-form";
import { router } from "expo-router";
import LottieView from "lottie-react-native";
import React, { useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const RegisterPage= () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [success,  setSuccess]  = useState(false);
    const register = useRegister();

    const form = useForm({
        defaultValues: {
            email: '',
            password: '',
            confirmPassword: '',
        },
    })

    const handleRegister = async () => {
        if (!email || !password || !confirmPassword) {
            Alert.alert('Error', 'Todos los campos son obligatorios.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Las contraseñas no coinciden.');
            return;
        }
        try {
            await register.mutateAsync({ email, password });
            setSuccess(true);
        } catch (err: any) {
            Alert.alert("Error al registrarse", err.message);
            console.error("Registro fallido:", err);
        }
    };

    if (success) {
        return (
            <View style={styles.successContainer}>
                <LottieView
                    source={require("../../../../assets/images/Mail BoxLetter Box.json")}
                    loop={false}
                    autoPlay
                    style={styles.successAnimation}
                />
                <Text style={styles.successTitle}>¡Revisa tu email!</Text>
                <Text style={styles.successText}>
                    Te enviamos un link de confirmación a{" "}
                <Text style={{ fontWeight:"700" }}>{email}</Text>.
                    {"  "}Confirma tu cuenta para poder iniciar sesión.
                </Text>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.link}>← Volver al login</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView style={{ flex : 1 }} behavior={Platform.OS === 'ios' ? 'padding' : "height"}>
            <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
                <View style={styles.header}>
                    <Image
                        source={require('../../../../assets/images/logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                    <Text style={styles.headerT}>Crea tu cuenta</Text>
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
                            }
                        }}
                    >
                        {(field) => (
                            <>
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
                            </>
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
                            <>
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
                            </>
                        )}
                    </form.Field>
                    <form.Field
                        name="confirmPassword"
                        validators={{
                            onChange: ({ value }) => {
                                if (!value) {
                                    return "Confirma tu contraseña";
                                }
                                if (value !== password) {
                                    return "Las contraseñas no coinciden";
                                }
                                const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_+\-*/\[\]]).{12,}$/;
                                if (!passwordRegex.test(value)) {
                                    return "Debe incluir al menos una mayúscula y un carácter especial";
                                }
                                return undefined;
                            }
                        }}
                    >
                        {(field) => (
                            <>
                                <Input
                                    label="Confirmar Contraseña"
                                    placeholder="Confirma tu contraseña"
                                    value={field.state.value}
                                    onChangeText={(text) => {
                                        field.handleChange(text);
                                        setConfirmPassword(text);
                                    }}
                                    secureTextEntry
                                    error={field.state.meta.errors[0]?.toString()}
                                />
                            </>
                        )}
                    </form.Field>
                    <Button
                        label="Crear Cuenta"
                        onPress={handleRegister}
                        isLoading={register.isPending}
                    />
                </View>
                <View style={styles.footer}>
                    <Text style={styles.footerText}>¿Ya tienes una cuenta? </Text>
                        <TouchableOpacity onPress={() => router.back()} style={{ alignItems: "center"}}>
                            <Text style={styles.link}> Inicia sesión</Text>
                        </TouchableOpacity>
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
    error: { color: "red", fontSize: 12, marginTop: -5},
    successContainer: { flex: 1, padding: 20, justifyContent: "center", alignItems: "center", backgroundColor: "#ffffff"},
    successIcon: { fontSize: 72, marginBottom: 20 },
    successTitle: { fontSize: 20, fontWeight: '800', color: "#001F3F", marginBottom: 10, textAlign: 'center'},
    successText: { fontSize: 14, color: "#80b5d3", fontWeight: '600', textAlign: 'center', lineHeight: 20, marginTop: 2, marginBottom: 30 },
    successAnimation: { width: 150, height: 150, marginBottom: 20 },
});