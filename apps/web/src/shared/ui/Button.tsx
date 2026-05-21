import { CSSProperties, ReactNode } from "react";

interface ButtonProps {
    children:   ReactNode;
    onClick?:   () => void;
    type?:      "button" | "submit" | "reset";
    variant?:   "primary" | "ghost";
    disabled?:  boolean;
    isLoading?: boolean;
}

export const Button = ({
    children, onClick, type = "button",
    variant = "primary", disabled, isLoading,
    }: ButtonProps) => {
    const isDisabled = disabled || isLoading;

    const base: CSSProperties = {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: "15px 24px",
        borderRadius: "10px",
        fontSize: "15px",
        fontWeight: "bold",
        cursor: isDisabled ? "not-allowed" : "pointer",
        transition: "opacity 0.2s ease",
        border: "none",
        width: "100%",
        opacity: isDisabled ? 0.7 : 1,
        marginTop: "10px",
    };

    const styles: Record<string, CSSProperties> = {
        primary: {
        backgroundColor: "#3c8dbc",
        color: "#ffffff",
        },
        ghost: {
        backgroundColor: "transparent",
        color: "#3c8dbc",
        border: "1px solid #3c8dbc",
        },
    };

    return (
        <button
        type={type}
        onClick={onClick}
        disabled={isDisabled}
        style={{ ...base, ...styles[variant] }}
        >
        {isLoading ? "Cargando..." : children}
        </button>
    );
};