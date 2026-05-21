import { useForgotPassword } from "@/features/auth/model/useForgotPassword";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { useForm } from "@tanstack/react-form";
import { router } from "expo-router";
import LottieView from "lottie-react-native";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const ForgotPasswordPage= () => {
    const [email, setEmail] = useState('');
    const [success, setSuccess] = useState(false);
    const forgotPassword = useForgotPassword();

    const form = useForm({
        defaultValues: {
            email: '',
        },
    })
    const handleSend = async () => {
        if (!email) {
        Alert.alert("Campo requerido", "Ingresa tu correo electrónico.");
        return;
        }
        try {
        await forgotPassword.mutateAsync(email);
        setSuccess(true);
        } catch (err: any) {
        Alert.alert("Error", err.message);
        }
    };
    
    if (success) {
        return (
        <View style={styles.successContainer}>
            <LottieView
                    source={require("../../../../assets/images/mail.json")}
                    loop={false}
                    autoPlay
                    style={styles.successAnimation}
            />
            <Text style={styles.successTitle}>¡Email enviado!</Text>
            <Text style={styles.successText}>
            Revisa tu bandeja de entrada en{" "}
            <Text style={{ fontWeight:"700" }}>{email}</Text>.
            {"  "}Haz clic en el link del email para
            establecer tu nueva contraseña.
            {"  "}Una vez cambiada, regresa aquí e inicia sesión.
            </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
            <Text style={styles.link}>← Volver al inicio de sesión</Text>
            </TouchableOpacity>
        </View>
        );
    }

    return (
        <KeyboardAvoidingView style={{ flex : 1 }} behavior={Platform.OS === 'ios' ? 'padding' : "height"}>
            <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
                <TouchableOpacity 
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <Text style={styles.backText}> Volver</Text>
                </TouchableOpacity>

                <View style={styles.header}>
                    <Text style={styles.headerT}>¿Olvidaste tu contraseña?</Text>
                    <Text style={styles.headerS}>ESFOT</Text>
                </View>
                <View style={styles.form}>
                    <Text style={styles.successTextPrompt}>
                        Te enviaremos un correo electrónico con las instrucciones
                    </Text>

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

                    <Button
                        label="Enviar instrucciones"
                        onPress={handleSend}
                        isLoading={forgotPassword.isPending}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    contenedor: { flex: 1, padding: 20, justifyContent: "center", backgroundColor: "#ffffff"},
    backBtn: { alignSelf: "flex-start",marginBottom: 10,marginTop: Platform.OS === 'ios' ? 0 : 20},
    backText: { fontSize: 14, color: '#007AFF', fontWeight: '600' },
    header: { alignItems: "center", marginBottom: 30 },
    form: { gap: 12 },
    logo: { width: 150, height: 80, marginBottom: 10 },
    successTextPrompt: {fontSize: 14, color: "#666666", textAlign: 'center', marginBottom: 10,lineHeight: 20},
    headerT: { fontSize: 20, fontWeight: '800', color: "#001F3F" },
    headerS: { fontSize: 14, color: "#80b5d3", fontWeight: '600', marginTop: 2, textAlign: 'center' },
    successContainer: { flex: 1, padding: 20, justifyContent: "center", alignItems: "center", backgroundColor: "#ffffff"},
    successIcon: { fontSize: 72, marginBottom: 20 },
    successTitle: { fontSize: 20, fontWeight: '800', color: "#001F3F", marginBottom: 10, textAlign: 'center'},
    successText: { fontSize: 14, color: "#80b5d3", fontWeight: '600', textAlign: 'center', lineHeight: 20, marginTop: 2, marginBottom: 30 },
    link: { fontSize: 14, color: '#007AFF', fontWeight: '600' },
    successAnimation: { width: 150, height: 150, marginBottom: 20 },
});