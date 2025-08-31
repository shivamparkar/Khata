import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
} from "react-native";
import { getProducts } from "../utils/storage";
import { getUdhar, saveUdhar } from "../utils/udharStorage";
import { Ionicons } from "@expo/vector-icons";

export default function AddUdharScreen() {
  const todayStr = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const [name, setName] = useState("");
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState(1);
  const [imageUri, setImageUri] = useState(null);

  const [allProducts, setAllProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [todayUdhars, setTodayUdhars] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const storedUdhars = await getUdhar();
        const storedProducts = await getProducts();

        const todaysList = storedUdhars.filter((u) => {
          const uDate = new Date(u.date).toLocaleDateString("en-CA", {
            timeZone: "Asia/Kolkata",
          });
          return uDate === todayStr;
        });
        setTodayUdhars(todaysList);

        const combined = [
          ...storedProducts,
          ...storedUdhars.flatMap((u) => u.items || []),
        ];

        const uniqueProducts = [
          ...new Map(
            combined
              .filter((p) => p?.product)
              .map((p) => [
                p.product.trim().toLowerCase(),
                { ...p, product: p.product.trim() },
              ])
          ).values(),
        ];
        setAllProducts(uniqueProducts);
      } catch (err) {
        console.error("Error loading data:", err);
      }
    })();
  }, []);

  const handleProductChange = (text) => {
    setProduct(text);
    if (!text.trim()) {
      setSuggestions([]);
      return;
    }
    const matches = allProducts.filter((p) =>
      p.product.toLowerCase().includes(text.toLowerCase())
    );
    setSuggestions(matches);
  };

  const handleSelectSuggestion = (item) => {
    setProduct(item.product);
    if (item.price) setPrice(item.price.toString());
    if (item.imageUri) setImageUri(item.imageUri);
    setSuggestions([]);
  };

  const handleSave = async () => {
    if (!name.trim() || !product.trim() || !price) return;

    const newItem = {
      id: Date.now().toString(),
      product,
      price: parseFloat(price.replace(/,/g, "")),
      qty,
      imageUri,
    };

    const all = await getUdhar();
    const existingIndex = all.findIndex(
      (u) => u.name === name && u.date === todayStr && u.paid === false
    );

    if (existingIndex !== -1) {
      all[existingIndex].items.push(newItem);
    } else {
      all.push({
        id: Date.now().toString(),
        name,
        date: todayStr,
        paid: false,
        items: [newItem],
      });
    }

    await saveUdhar(all);

    setTodayUdhars(all.filter((u) => u.date === todayStr));
    setProduct("");
    setPrice("");
    setQty(1);
    setImageUri(null);
  };

  const totalForToday = todayUdhars.reduce(
    (sum, u) => sum + u.items.reduce((sub, p) => sub + p.price * p.qty, 0),
    0
  );

  return (
    <View style={styles.container}>
      {/* Name */}
      <TextInput
        style={styles.bigInput}
        placeholderTextColor="#888"
        placeholder="Person's Name"
        value={name}
        onChangeText={setName}
      />

      {/* Product */}
      <TextInput
        style={styles.bigInput}
          placeholderTextColor="#888"
        placeholder="Product Name"
        value={product}
        onChangeText={handleProductChange}
      />

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          keyExtractor={(item, idx) => `${item.product}-${idx}`}
          style={{ maxHeight: 250 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.suggestionItem}
              onPress={() => handleSelectSuggestion(item)}
            >
              {item.imageUri && (
                <Image
                  source={{ uri: item.imageUri }}
                  style={styles.suggestionImage}
                />
              )}
              <Text style={styles.suggestionText}>{item.product}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Price */}
      <View style={styles.priceRow}>
        <Text style={styles.rupee}>₹</Text>
        <TextInput
          style={styles.priceInput}
          placeholder="Price"
          keyboardType="numeric"
           placeholderTextColor="#888"
          value={price}
          onChangeText={(text) => {
            const raw = text.replace(/,/g, "");
            if (!isNaN(raw) && raw !== "") {
              setPrice(parseInt(raw, 10).toLocaleString("en-IN"));
            } else {
              setPrice("");
            }
          }}
        />
      </View>

      {/* Quantity */}
      <View style={styles.qtyRow}>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => setQty(qty > 1 ? qty - 1 : 1)}
        >
          <Text style={styles.qtyBtnText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.qtyText}>{qty}</Text>
        <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(qty + 1)}>
          <Text style={styles.qtyBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Save */}
      <TouchableOpacity
        style={[styles.actionBtn, { backgroundColor: "#4ac113" }]}
        onPress={handleSave}
      >
        <Ionicons name="save-outline" size={20} color="#fff" />
        <Text style={styles.actionBtnText}>Save Udhar</Text>
      </TouchableOpacity>

      {/* History */}
      <Text style={styles.historyTitle}>Today's Udhars</Text>
      <FlatList
        data={todayUdhars}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const personTotal = item.items.reduce(
            (sum, p) => sum + parseFloat(p.price) * p.qty,
            0
          );
          return (
            <View style={styles.saleItem}>
              <Text style={styles.saleText}>
                {item.name} — Total: ₹{personTotal}
              </Text>
              {item.items.map((p) => (
                <Text key={p.id} style={styles.saleProductText}>
                  • {p.product} — ₹{p.price} × {p.qty} = ₹
                  {parseFloat(p.price) * p.qty}
                </Text>
              ))}
            </View>
          );
        }}
      />

      <Text style={styles.total}>Total: ₹{totalForToday}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#FAFAFA",
  },
  dateText: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
    color: "#1a1a1a",
  },
  bigInput: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 18,
    borderWidth: 2,
    borderColor: "#E0E0E0",
    color: "#000",
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#F0F4FF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  suggestionImage: {
    width: 40,
    height: 40,
    marginRight: 12,
    borderRadius: 6,
  },
  suggestionText: {
    fontSize: 18,
    color: "#222",
    fontWeight: "500",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#E0E0E0",
    paddingHorizontal: 12,
  },
  rupee: {
    fontSize: 24,
    marginRight: 6,
   color: "#007bff",
  },
  priceInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 20,
    color: "#000",
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    justifyContent: "center",
  },
  qtyBtn: {
    backgroundColor: "#4A90E2",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 6,
  },
  qtyBtnText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  qtyText: {
    marginHorizontal: 18,
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  actionBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 8,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 8,
    height: 20,
  },
  historyTitle: {
    fontSize: 19,
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 12,
    color: "#111",
  },
  saleItem: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  saleText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  saleProductText: {
    fontSize: 20,
    color: "#333",
    marginLeft: 24,
    marginBottom: 4,
    fontWeight: "400",
  },
  total: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 10,
    color: "#111",
  },
});
