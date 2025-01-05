import { View, Text, StyleSheet } from "react-native";

const ComicsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lista de Comics</Text>
      {/* Adicione a lógica para exibir os comics aqui */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f4f4",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
});

export default ComicsScreen;
