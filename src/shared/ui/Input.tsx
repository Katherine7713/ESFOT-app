import React from "react";
import { Input as TamaguiInput, Text, YStack } from "tamagui";

interface InputProps {
    label:           string;
    value:           string;
    onChangeText:    (t: string) => void;
    placeholder?:    string;
    secureTextEntry?: boolean;
    keyboardType?:   "default" | "email-address" | "numeric";
    error?:          string;
    autoCapitalize?: "none" | "sentences" | "words";
}

export const Input = ({
    label, value, onChangeText, placeholder,
    secureTextEntry, keyboardType = "default", error,
    autoCapitalize = "none",
}: InputProps) => {
    const borderColor = error ? "#DC2626" : "#3c8dbc";

    return (
        <YStack gap={8} width="100%">
            <Text fontSize={14} fontWeight="600" color="#4A4A4A" marginBottom={4}>{label}</Text>
            <TamaguiInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={"#80b5d3" as any}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
                autoCorrect={false}
                borderWidth={1}
                borderColor={borderColor}
                borderRadius={10}
                padding={15}
                backgroundColor="#ffffff"
                color="#000000"
                fontSize={15}
                height={50} 
                paddingHorizontal={15}

                focusStyle={{
                    borderColor: error ? "#DC2626" : "#001F3F",
                    borderWidth: 1.5
                }}
            />
            {error && <Text color="red" fontSize={12} marginTop={-2}>{error}</Text>}
        </YStack>
    )
};