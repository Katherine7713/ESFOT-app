import Success from "@/assets/images/Success.json";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import type { CSSProperties } from "react";
import { useState } from "react";
import Lottie from 'react-lottie-player/dist/LottiePlayerLight';
import { useResetPassword } from "../model/useResetPassword";

export const ResetPasswordForm = () => {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [valError, setValError] = useState("");
    const [didSubmit, setDidSubmit] = useState(false);
    const { status, error, updatePassword } = useResetPassword();

    const handleSubmit = async () => {
        setDidSubmit(true);
        setValError("");
        if (password.length < 8) {
        setValError("La contraseña debe tener al menos 8 caracteres.");
        return;
        }
        if (password !== confirm) {
        setValError("Las contraseñas no coinciden.");
        return;
        }
        await updatePassword(password);
    };

    if (status === "loading") {
        return (
        <p style={{ textAlign: "center", color: "#80b5d3", fontWeight: "600" }}>
            Verificando link...
        </p>
        );
    }

    if (status === "success") {
        return (
        <div style={{ textAlign: "center" }}>
            <div style={lottieContainer}>
                <Lottie
                    animationData={Success}
                    loop={false}
                    play
                />
            </div>
            <h3 style={{ color: "#3c8dbc", marginBottom: "8px", fontWeight: "800" }}>
            ¡Contraseña actualizada!
            </h3>
            <p style={{ color: "#4A4A4A" }}>
            Regresa a la app móvil e inicia sesión con tu nueva contraseña.
            </p>
        </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <Input
            label="Nueva contraseña"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Mínimo 8 caracteres"
        />
        <Input
            label="Confirmar contraseña"
            type="password"
            value={confirm}
            onChange={setConfirm}
            placeholder="Repite tu contraseña"
        />
        {(valError || (didSubmit && error)) && (
            <p style={{ color: "red", fontSize: "12px", margin: 0, marginTop: "-5px" }}>
            {valError || (didSubmit ? error : null)}
            </p>
        )}
        <Button onClick={handleSubmit} isLoading={status === "updating"}>
            Actualizar contraseña
        </Button>
        </div>
    );
};

const lottieContainer: CSSProperties = {
    width: "120px", 
    height: "120px", 
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto"
}