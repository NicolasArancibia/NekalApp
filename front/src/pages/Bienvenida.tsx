import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Login from "./Login";
import { useApp } from "../utils/AppContext";
import { color, size, space } from "../styles/theme";
import { PressableScale, Txt, nekaImage } from "../components/ui/base";
import HojaTerminos from "../components/ui/legal/HojaTerminos";

export default function Bienvenida() {
  const { enterGuest } = useApp();
  const [legal, setLegal] = useState(false);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            padding: space.xxl,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 460,
              alignSelf: "center",
              gap: space.xl,
            }}
          >
            <View style={{ alignItems: "center", gap: space.sm }}>
              <Image
                source={nekaImage(3)}
                style={{ width: 104, height: 120 }}
                resizeMode="contain"
                accessibilityLabel="Neka te saluda"
              />
              <Txt
                variant="largeTitle"
                tone="primary"
                accessibilityRole="header"
              >
                Nekal
              </Txt>
              <Txt tone="secondary" align="center">
                Tu correo y tus calendarios, juntos y en el tiempo.
              </Txt>
            </View>
            <Login onGuest={enterGuest} />
            <PressableScale
              onPress={() => setLegal(true)}
              accessibilityRole="link"
              accessibilityLabel="Ver los Términos y la Privacidad"
              style={{ minHeight: size.minTouch, justifyContent: "center" }}
            >
              <Txt variant="caption" tone="secondary" align="center">
                Al continuar aceptas los{" "}
                <Txt variant="caption" tone="primary" weight={600}>
                  Términos
                </Txt>{" "}
                y la{" "}
                <Txt variant="caption" tone="primary" weight={600}>
                  Privacidad
                </Txt>
              </Txt>
            </PressableScale>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <HojaTerminos visible={legal} onClose={() => setLegal(false)} />
    </SafeAreaView>
  );
}
