import { useState } from "react";
import { TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { color, font, radius, size, space, type } from "../../../styles/theme";
import PressableScale from "./PressableScale";
import Txt from "./Txt";

export default function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  secure = false,
  keyboardType = "default",
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  secure?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
  error?: string;
}) {
  const [focused, setFocused] = useState(false);
  // Las contraseñas se pueden mostrar con el ojo.
  const [visible, setVisible] = useState(false);
  return (
    <View style={{ gap: space.xs + 2 }}>
      <Txt variant="callout" weight={600}>
        {label}
      </Txt>
      <View
        style={{
          flexDirection: "row",
          alignItems: multiline ? "stretch" : "center",
          borderWidth: 1,
          borderColor: error
            ? color.danger
            : focused
              ? color.primary
              : color.lineStrong,
          borderRadius: radius.sm,
          backgroundColor: color.background,
        }}
      >
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={color.inkSecondary}
          multiline={multiline}
          secureTextEntry={secure && !visible}
          autoCapitalize={
            secure || keyboardType === "email-address" ? "none" : "sentences"
          }
          keyboardType={keyboardType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            flex: 1,
            paddingHorizontal: space.md,
            paddingVertical: space.md,
            minHeight: multiline ? 96 : 46,
            textAlignVertical: multiline ? "top" : "center",
            color: color.ink,
            fontFamily: font[500],
            fontSize: type.body.size,
          }}
        />
        {secure && (
          <PressableScale
            onPress={() => setVisible(!visible)}
            accessibilityLabel={
              visible ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            style={{
              minWidth: size.minTouch,
              minHeight: size.minTouch,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={visible ? "eye-off-outline" : "eye-outline"}
              size={size.icon}
              color={color.inkSecondary}
            />
          </PressableScale>
        )}
      </View>
      {!!error && (
        <Txt variant="caption" tone="danger">
          {error}
        </Txt>
      )}
    </View>
  );
}
