interface InputProps {
    label:        string;
    type?:        string;
    value:        string;
    onChange:     (v: string) => void;
    placeholder?: string;
    error?:       string;
}

export const Input = ({
    label, type = "text", value, onChange, placeholder, error
    }: InputProps) => (
    <div style={{ display: "flex", flexDirection: "column" }}>
        <label style={{ fontSize: "13px", fontWeight: "600", color: "#4A4A4A", marginBottom: "8px" }}>
        {label}
        </label>
        <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
            width: "100%",
            padding: "15px",
            border: `1px solid ${error ? "red" : "#3c8dbc"}`,
            borderRadius: "10px",
            fontSize: "15px",
            color: "#000000",
            backgroundColor: "#ffffff",
            outline: "none",
            fontFamily: "inherit",
            marginTop: "8px",
            boxSizing: "border-box",
        }}
        />
        {error && (
        <span style={{ color: "red", fontSize: "12px", marginTop: "4px" }}>{error}</span>
        )}
    </div>
);