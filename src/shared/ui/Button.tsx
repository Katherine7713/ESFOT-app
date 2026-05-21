import LottieView from "lottie-react-native";
import React from "react";
import { Text, View, XStack } from "tamagui";
import Loading from "../../../assets/images/Loading Dots Blue.json";

interface ButtonProps {
    onPress:    () => void;
    label:      string;
    isLoading?: boolean;
    variant?:   "primary" | "ghost" | "danger";
    disabled?:  boolean;
    icon?: React.ReactNode;
}

export const Button = ({
    onPress, label, isLoading, variant = "primary", disabled, icon
}: ButtonProps) => {
    const isDisabled = disabled || isLoading;

    const getVariantStyles = () => {
        switch (variant) {
            case "ghost":
                return {
                    backgroundColor: "transparent" as const,
                    borderWidth: 1,
                    borderColor: "#3c8dbc",
                    pressStyle: { backgroundColor: "rgba(60, 141, 188, 0.1)" }
                };
            case "danger":
                return {
                    backgroundColor: "#DC2626" as const,
                    borderWidth: 0,
                    borderColor: "transparent",
                    pressStyle: { backgroundColor: "#B91C1C" }
                };
            case "primary":
            default:
                return {
                    backgroundColor: "#0a4b70" as const,
                    borderWidth: 0,
                    borderColor: "transparent",
                    pressStyle: { backgroundColor: "#2d6b91" }
                };
        }
    };

    const currentStyles = getVariantStyles();
    const labelColor = variant === "ghost" ? "#3c8dbc" : "#ffffff";

    const fBackgroundColor = isLoading ? "#ffffff" : currentStyles.backgroundColor;
    const fBorderColor = isLoading ? "#abcaf1" : currentStyles.borderColor;
    const fBorderWidth = isLoading ? 1 : currentStyles.borderWidth;

    return (
        <XStack
            onPress={onPress}
            disabled={isDisabled}
            borderRadius={10}
            padding={15}
            alignItems="center"
            justifyContent="center"
            marginTop={10}
            opacity={isDisabled ? 0.7 : 1}
            backgroundColor={fBackgroundColor}
            borderWidth={fBorderWidth}
            borderColor={fBorderColor}
            pressStyle={isLoading ? {} : currentStyles.pressStyle}
        >
            {isLoading ? (
                <View width={40} height={40} justifyContent="center" alignItems="center" backgroundColor={"transparent"}>
                    <LottieView
                        source={Loading}
                        autoPlay
                        loop
                        style={{ width: "100%", height: "100%" }}
                    />
                </View>
            ) : (
                <>
                    {icon && !isLoading && icon}
                    <Text
                        color={labelColor}
                        fontWeight="700"
                        fontSize={15}
                    >
                        {label}
                    </Text>
                </>
            )}
        </XStack>
    );
};