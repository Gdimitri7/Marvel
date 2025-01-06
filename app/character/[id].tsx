import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { useRouter, useLocalSearchParams, useNavigation } from "expo-router";
import { getKey } from "../../utils/secureStore";
import md5 from "md5";

interface Comic {
  id: number;
  title: string;
  thumbnail: {
    path: string;
    extension: string;
  };
}

interface CharacterDetails {
  id: number;
  name: string;
  description: string;
  thumbnail: {
    path: string;
    extension: string;
  };
  comics: {
    items: { resourceURI: string }[];
  };
}

const CharacterDetailsScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const navigation = useNavigation();
  const [character, setCharacter] = useState<CharacterDetails | null>(null);
  const [comics, setComics] = useState<Comic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCharacterDetails = async () => {
      try {
        const publicKey = await getKey("public_key");
        const privateKey = await getKey("private_key");
        if (!publicKey || !privateKey) {
          throw new Error("Chaves não configuradas");
        }

        const ts = new Date().getTime();
        const hash = md5(`${ts}${privateKey}${publicKey}`);
        const url = `https://gateway.marvel.com/v1/public/characters/${id}?ts=${ts}&apikey=${publicKey}&hash=${hash}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data?.data?.results?.[0]) {
          const characterDetails = data.data.results[0];
          setCharacter(characterDetails);

          // Atualizar o título da página
          navigation.setOptions({ title: characterDetails.name });

          // Buscar detalhes das revistas
          const comicsPromises = characterDetails.comics.items.map(
            async (item: { resourceURI: any }) => {
              const comicResponse = await fetch(
                `${item.resourceURI}?ts=${ts}&apikey=${publicKey}&hash=${hash}`
              );
              const comicData = await comicResponse.json();
              return comicData?.data?.results?.[0];
            }
          );

          const comicsDetails = await Promise.all(comicsPromises);
          setComics(comicsDetails.filter((comic) => comic?.thumbnail?.path)); // Filtrar comics com thumbnail
        }
      } catch (error) {
        console.error("Error fetching character details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCharacterDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#d32f2f" />
        <Text>Loading character information...</Text>
      </View>
    );
  }

  if (!character) {
    return (
      <View style={styles.container}>
        <Text>Unable to load character information.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image
        source={{
          uri: `${character.thumbnail.path}.${character.thumbnail.extension}`,
        }}
        style={styles.characterImage}
      />
      <Text style={styles.characterName}>{character.name}</Text>
      <Text style={styles.characterDescription}>
        {character.description ||
          "No description available for this character."}
      </Text>

      <Text style={styles.comicsTitle}>Comics:</Text>
      <FlatList
        data={comics}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.comicCard}>
            <Image
              source={{
                uri: `${item.thumbnail.path}.${item.thumbnail.extension}`,
              }}
              style={styles.comicImage}
            />
            <Text style={styles.comicTitle}>{item.title}</Text>
          </View>
        )}
        horizontal
        ListEmptyComponent={
          <Text style={styles.noComics}>No comic books found.</Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f4f4f4",
  },
  characterImage: {
    width: 200,
    height: 200,
    borderRadius: 100,
    marginBottom: 20,
  },
  characterName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  characterDescription: {
    fontSize: 16,
    color: "#555",
    marginTop: 10,
    textAlign: "center",
    marginBottom: 20,
  },
  comicsTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
    marginBottom: 10,
    textAlign: "center",
  },
  comicCard: {
    alignItems: "center",
    marginHorizontal: 10,
    width: 120,
  },
  comicImage: {
    width: 100,
    height: 150,
    borderRadius: 8,
  },
  comicTitle: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
    marginTop: 5,
  },
  noComics: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
});

export default CharacterDetailsScreen;
