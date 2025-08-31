import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { getUdhar, markUdharPaid } from "../utils/udharStorage";

export default function PendingUdharScreen() {
  const [list, setList] = useState([]);

  const loadData = async () => {
    const data = await getUdhar();
    setList(data.filter((item) => !item.paid));
  };

  const handleMarkPaid = async (id) => {
    await markUdharPaid(id);
    loadData();
  };

  useEffect(() => {
    const unsubscribe = loadData();
    return unsubscribe;
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.text}>{item.name} - {item.product} ({item.qty})</Text>
            <TouchableOpacity onPress={() => handleMarkPaid(item.id)}>
              <Text style={styles.paidBtn}>✔ Paid</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No pending udhar</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", padding: 10, borderBottomWidth: 1, borderColor: "#ddd" },
  text: { fontSize: 16 },
  paidBtn: { color: "green", fontWeight: "bold" },
  empty: { textAlign: "center", marginTop: 20, color: "#666" }
});
