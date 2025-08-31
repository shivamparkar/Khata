import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { Ionicons } from "@expo/vector-icons";
import { getProducts, saveProducts } from "../utils/storage";

export default function AddProductTab() {
    const today = new Date().toISOString().split("T")[0];
    const [product, setProduct] = useState("");
    const [price, setPrice] = useState("");
    const [qty, setQty] = useState(1);
    const [sales, setSales] = useState([]);
    const [imageUri, setImageUri] = useState(null);

    const [allProducts, setAllProducts] = useState([]);
    const [suggestions, setSuggestions] = useState([]);

    useEffect(() => {
      const loadSales = async () => {
        const storedSales = await getProducts();
        setSales(storedSales);
      };
      loadSales();
    }, []);

    useEffect(() => {
      const loadData = async () => {
        const stored = await getProducts();
        setSales(stored);

        const uniqueProducts = [
          ...new Map(stored.map((p) => [p.product, p])).values(),
        ];
        setAllProducts(uniqueProducts);
      };
      loadData();
    }, []);

    const handleCapturePhoto = async () => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        alert("Camera permission is required");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 1 });
      if (!result.canceled) {
        const sourceUri = result.assets[0].uri;
        const destUri =
          FileSystem.documentDirectory + `${Date.now()}_product.jpg`;
        await FileSystem.copyAsync({ from: sourceUri, to: destUri });
        setImageUri(destUri);
      }
    };

    const handleSave = async () => {
      if (!product || !price) return;
      const newSale = {
        id: Date.now().toString(),
        date: today,
        product,
        price: parseFloat(price.replace(/,/g, "")),
        qty,
        imageUri,
      };
      const updatedSales = [...sales, newSale];
      setSales(updatedSales);
      await saveProducts(updatedSales);

      const uniqueProducts = [
        ...new Map(updatedSales.map((p) => [p.product, p])).values(),
      ];
      setAllProducts(uniqueProducts);

      setProduct("");
      setPrice("");
      setQty(1);
      setImageUri(null);
    };

    const handleProductChange = (text) => {
      setProduct(text);
      if (text.trim() === "") {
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

  const tod = new Date();
const todayStr = tod.toISOString().split("T")[0]; // e.g. "2025-08-28"

const totalEarningsToday = sales
  .filter(s => {
    const saleDate = new Date(s.date); // assumes s.date is a valid date string or timestamp
    return saleDate.toISOString().split("T")[0] === todayStr;
  })
  .reduce((sum, s) => sum + s.price * s.qty, 0);


  return (
    // <TouchableWithoutFeedback
    //   onPress={() => {
    //     setSuggestions([]);
    //     Keyboard.dismiss();
    //   }}
    // >
    <View style={styles.container}>
      {/* Date */}
      {/* <View style={styles.dateBox}>
          <Text style={styles.dateText}>📅 {today}</Text>
        </View> */}

      {/* Product Name */}
      <TextInput
        style={styles.bigInput}
        placeholder="Product Name"
        value={product}
          placeholderTextColor="#888"
        onChangeText={handleProductChange}
      />

      {suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          keyExtractor={(item) => item.product}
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
              const formatted = parseInt(raw, 10).toLocaleString("en-IN");
              setPrice(formatted);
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

      {/* Capture Photo */}
      {/* Actions row: Photo + Save side by side */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            styles.actionBtnLeft,
            { backgroundColor: "#dc5841ff" },
          ]}
          onPress={handleCapturePhoto}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="camera-outline" size={22} color="#fff" />
          <Text style={styles.actionBtnText}>Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            styles.actionBtnRight,
            { backgroundColor: "#4ac113ff" },
          ]}
          onPress={handleSave}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="save-outline" size={22} color="#fff" />
          <Text style={styles.actionBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.historyTitle}>Today's Sales</Text>
      <View style={{ flex: 1 }}>
        <FlatList
          data={sales.filter((item) => item.date === today)}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => (
            <View
              style={[
                styles.saleItem,
                { backgroundColor: index % 2 === 0 ? "#ffffff" : "#f4f8ff" },
              ]}
            >
              <View style={styles.imageWrapper}>
                {item.imageUri ? (
                  <Image
                    source={{ uri: item.imageUri }}
                    style={styles.saleImage}
                  />
                ) : (
                  <View style={styles.placeholderIcon}>
                    <Ionicons name="image-outline" size={28} color="#aaa" />
                  </View>
                )}
              </View>

              <Text style={styles.saleText}>
                {item.product} - ₹{item.price} × {item.qty} = ₹
                {item.price * item.qty}
              </Text>
            </View>
          )}
        />
      </View>

      <Text style={styles.total}>Total Earnings: ₹{totalEarningsToday}</Text>
    </View>
    // </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#f9f9f9" },

  dateBox: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  dateText: { fontSize: 20, fontWeight: "bold", color: "#333" },

  bigInput: {
    borderWidth: 1.5,
    borderColor: "#007bff",
    padding: 19,
    fontSize: 18,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#fff",
        color: "#000",
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#007bff",
    borderRadius: 8,
    backgroundColor: "#fff",
    marginBottom: 12,

    height: 60,
    paddingHorizontal: 8,
    alignSelf: "center",
  },
  rupee: {
    fontSize: 22,
    fontWeight: "bold",
    paddingHorizontal: 12,
    color: "#007bff",
  },
  priceInput: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontSize: 16,
    textAlign: "left",
    minWidth: 60,
     color: "#000",
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 15,
  },
  qtyBtn: {
    backgroundColor: "#007bff",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  qtyBtnText: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  qtyText: {
    fontSize: 24,
    fontWeight: "bold",
    minWidth: 50,
    textAlign: "center",
    color: "#333",
  },

  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
  },
  actionBtnLeft: { marginRight: 6 },
  actionBtnRight: { marginLeft: 6 },
  actionBtnText: {
    color: "#ffffffff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 6,
  },

  previewImage: {
    width: 120,
    height: 120,
    marginVertical: 8,
    borderRadius: 8,
    alignSelf: "center",
  },

  historyTitle: { marginTop: 12, fontWeight: "bold", fontSize: 18 },
  saleItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 6,
  },
  imageWrapper: {
    width: 50,
    height: 50,
    marginRight: 12,
  },
  saleImage: { width: 40, height: 40, marginRight: 8, borderRadius: 5 },
  saleText: { fontSize: 18, lineHeight: 26, fontWeight: "600", color: "#222" },
  total: { marginTop: 8, fontWeight: "bold", fontSize: 18 },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  suggestionImage: {
    width: 30,
    height: 30,
    borderRadius: 4,
    marginRight: 8,
  },
  suggestionText: {
    fontSize: 16,
    color: "#333",
  },
  placeholderIcon: {
    width: 40,
    height: 40,
    marginRight: 8,
    borderRadius: 5,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
});
