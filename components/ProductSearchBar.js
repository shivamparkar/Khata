import React, { useState, useEffect } from "react";
import { View, TextInput, FlatList, Text, Image, TouchableOpacity } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { getProducts, saveProducts } from "../utils/storage";

export default function ProductSearchBar() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const list = await getProducts();
    setProducts(list);
  };

  const searchProducts = (text) => {
    setQuery(text);
    const matches = products.filter(p =>
      p.name.toLowerCase().includes(text.toLowerCase())
    );
    setSuggestions(matches);
  };

  const addProduct = async (name) => {
    let imageUri = null;
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.5 });
    if (!result.canceled) {
      const fileName = `${Date.now()}.jpg`;
      const newPath = FileSystem.documentDirectory + fileName;
      await FileSystem.moveAsync({ from: result.assets[0].uri, to: newPath });
      imageUri = newPath;
    }
    const updated = [...products, { name, imageUri }];
    await saveProducts(updated);
    setProducts(updated);
    searchProducts(name);
  };

  return (
    <View style={{ padding: 20 }}>
      <TextInput
        placeholder="Search or add product"
        value={query}
        onChangeText={searchProducts}
        style={{ borderWidth: 1, padding: 10, fontSize: 18 }}
      />

      <FlatList
        data={suggestions.length ? suggestions : [{ name: `Add "${query}"`, isNew: true }]}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => item.isNew ? addProduct(query) : setQuery(item.name)}
            style={{ flexDirection: "row", alignItems: "center", padding: 10 }}
          >
            {item.imageUri && !item.isNew && (
              <Image source={{ uri: item.imageUri }} style={{ width: 40, height: 40, marginRight: 10 }} />
            )}
            <Text style={{ fontSize: 18 }}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
