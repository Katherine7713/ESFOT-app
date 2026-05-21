import Confirm from "@/assets/images/CONFETTI.json";
import { useConfirmEmail } from "@/features/confirm-email/model/useConfirmEmail";
import type { CSSProperties } from "react";
import Lottie from 'react-lottie-player/dist/LottiePlayerLight';

export const ConfirmEmailPage = () => {
    const { status, error } = useConfirmEmail();

    const content = () => {
        if (status === "loading") return (
        <div style={contentCenter}>
            <div style={{ fontSize:"48px", marginBottom:"16px" }}>⏳</div>
            <h2 style={{ color: "#001F3F", fontWeight: "800" }}>Confirmando tu cuenta...</h2>
            <p style={{ color: "#4A4A4A" }}>Un momento por favor.</p>
        </div>
        );
        if (status === "error") return (
        <div style={contentCenter}>
            <div style={{ fontSize:"48px", marginBottom:"16px" }}>❌</div>
            <h2 style={{ color: "red", fontWeight: "800" }}>Link inválido</h2>
            <p style={{ color: "#4A4A4A" }}>{error}</p>
        </div>
        );
        return (
        <div style={contentCenter}>
            <div style={lottieContainer}>
                <Lottie
                    animationData={Confirm}
                    loop={false}
                    play
                />
            </div>
            <h2 style={{ color: "#245877", marginBottom: "12px", fontWeight: "800" }}>
            ¡Cuenta confirmada!
            </h2>
            <p style={{ color: "#4A4A4A", marginBottom: "8px" }}>
            Tu cuenta ha sido verificada exitosamente.
            </p>
            <p style={{ color: "#90cbec", fontWeight: "600" }}>
            Regresa a la aplicación móvil e inicia sesión.
            </p>
        </div>
        );
    };

    return (
        <main style={layout}>
        <div style={card}>
            <div style={header}>
            <h1 style={{ color: "#fff", margin: "8px 0 4px", fontSize: "22px", fontWeight: "800" }}>
                ESFOT Auth
            </h1>
            <p style={{ color: "rgba(255,255,255,0.7)", margin: 0, fontSize: "14px", fontWeight: "600" }}>
                Confirmación de cuenta
            </p>
            </div>
            <div style={{ padding: "36px 32px" }}>{content()}</div>
        </div>
        </main>
    );
};

const layout: CSSProperties = {
    minHeight: "100vh",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
};

const card: CSSProperties = {
    background: "#ffffff",
    borderRadius: "10px",
    boxShadow: "0 4px 24px rgba(0,31,63,0.10)",
    width: "100%",
    maxWidth: "420px",
    overflow: "hidden",
};

const header: CSSProperties = {
    background: "#145377",
    padding: "28px 32px",
    textAlign: "center",
};

const contentCenter: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center"
};

const lottieContainer: CSSProperties = {
    width: "120px", 
    height: "120px", 
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto"
}