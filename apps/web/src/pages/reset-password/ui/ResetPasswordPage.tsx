import Password from "@/assets/images/Password.json";
import { ResetPasswordForm } from "@/features/reset-password/ui/ResetPasswordForm";
import type { CSSProperties } from "react";
import Lottie from 'react-lottie-player/dist/LottiePlayerLight';

export const ResetPasswordPage = () => (
    <main style={layout}>
        <div style={card}>
        <div style={header}>
            <div style={lottieContainer}>
                <Lottie
                    animationData={Password}
                    loop={false}
                    play
                />
            </div>
            <h1 style={{ color:"#fff", margin:"8px 0 4px", fontSize:"22px" }}>
            Nueva contraseña
            </h1>
            <p style={{ color:"rgba(255,255,255,0.7)", margin:0, fontSize:"14px" }}>
            ESFOT Auth — Recuperación de acceso
            </p>
        </div>
        <div style={{ padding:"36px 32px" }}>
            <ResetPasswordForm />
        </div>
        </div>
    </main>
);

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
    background: "#3c8dbc",
    padding: "28px 32px",
    textAlign: "center",
};

const lottieContainer: CSSProperties = {
    width: "120px", 
    height: "120px", 
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto"
}