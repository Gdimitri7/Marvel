import React, { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { View, Image, StyleSheet } from "react-native";

const saveKeys = async () => {
  await SecureStore.setItemAsync(
    "public_key",
    "0bd17233188672960289ddc012f9d177"
  );
  await SecureStore.setItemAsync(
    "private_key",
    "d8876052eb339d9b60a1ce848e51f1c00844bbde"
  );
};

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Salvar as chaves na inicialização do aplicativo
    saveKeys();

    // Exibir a splash screen por 2 segundos
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    return () => clearTimeout(timer); // Limpa o timer ao desmontar
  }, []);

  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        <Image
          source={require("../assets/marvel-logo.png")} // Certifique-se de ter a logo na pasta assets
          style={styles.logo}
        />
      </View>
    );
  }

  return <Stack />;
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EC1D24", // Fundo preto para a splash screen
  },
  logo: {
    width: 500,
    height: 400, // Ajuste o tamanho da logo conforme necessário
    resizeMode: "contain",
  },
});
