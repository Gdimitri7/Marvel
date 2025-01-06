import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { getKey } from "../utils/secureStore";
import md5 from "md5";
import { useRouter } from "expo-router";

interface Character {
  id: number;
  name: string;
  thumbnail: {
    path: string;
    extension: string;
  };
}

const CharactersScreen = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState("");
  const router = useRouter();

  const fetchCharacters = async (loadMore = false, searchQuery = "") => {
    try {
      if (loadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        if (!loadMore) setOffset(0); // Reinicia o offset para uma nova busca
      }

      const publicKey = await getKey("public_key");
      const privateKey = await getKey("private_key");
      if (!publicKey || !privateKey) {
        throw new Error("Chaves não configuradas");
      }

      const ts = new Date().getTime();
      const hash = md5(`${ts}${privateKey}${publicKey}`);
      const baseUrl = `https://gateway.marvel.com/v1/public/characters`;
      const url = `${baseUrl}?ts=${ts}&apikey=${publicKey}&hash=${hash}&limit=20&offset=${
        loadMore ? offset : 0
      }${searchQuery ? `&nameStartsWith=${searchQuery}` : ""}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data?.data?.results) {
        setCharacters((prevCharacters) =>
          loadMore
            ? [...prevCharacters, ...data.data.results]
            : data.data.results
        );
        setHasMore(data.data.results.length > 0);
        setOffset((prevOffset) => prevOffset + 20);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error searching for characters:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchCharacters();
  }, []);

  const handleSearch = (text: string) => {
    setSearch(text);
    fetchCharacters(false, text); // Nova busca com o texto digitado
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    return <ActivityIndicator size="small" color="#d32f2f" />;
  };

  if (loading && characters.length === 0) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#d32f2f" />
        <Text>Loading characters...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search character..."
        value={search}
        onChangeText={(text) => handleSearch(text)}
      />
      <FlatList
        data={characters}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2} // Define duas colunas
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.characterCard}
            onPress={() => router.push(`./character/${item.id}`)} // Navega para a tela de detalhes
          >
            <Image
              source={{
                uri: `${item.thumbnail.path}.${item.thumbnail.extension}`,
              }}
              style={styles.characterImage}
            />
            <Text style={styles.characterName}>{item.name}</Text>
          </TouchableOpacity>
        )}
        onEndReached={() => {
          if (hasMore && !loadingMore) {
            fetchCharacters(true, search);
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f4f4",
    padding: 10,
  },
  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  characterCard: {
    flex: 1,
    margin: 10,
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  characterImage: {
    width: 100,
    height: 100,
    borderRadius: 10, // Reduz o borderRadius para bordas suaves
    marginBottom: 10,
  },
  characterName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
});

export default CharactersScreen;
