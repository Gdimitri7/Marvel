import React, { useEffect } from "react";
import { View, Image, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

const SplashScreen = () => {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/"); // Navega para a tela principal após 2 segundos
    }, 2000);

    return () => clearTimeout(timer); // Limpa o temporizador ao desmontar
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/marvel-logo.png")} // Certifique-se de que a logo está na pasta assets
        style={styles.logo}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#d32f2f", // Fundo vermelho
  },
  logo: {
    width: 300, // Largura fixa
    height: 150, // Altura fixa
    resizeMode: "contain", // Garante que a proporção seja mantida
  },
});

export default SplashScreen;
