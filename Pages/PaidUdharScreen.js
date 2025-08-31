import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import { getUdhar } from "../utils/udharStorage";
import { format, isSameDay } from "date-fns";

export default function UdharListScreen() {
  const [list, setList] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [filterPaid, setFilterPaid] = useState(true);

  const loadData = async () => {
    const data = await getUdhar();
    const filtered = data.filter(
      (item) =>
        item.paid === filterPaid &&
        isSameDay(new Date(item.date), selectedDate)
    );
    setList(filtered);
  };

  useEffect(() => {
    loadData();
  }, [selectedDate, filterPaid]);

  const onChangeDate = (event, date) => {
    if (date) setSelectedDate(date);
    if (Platform.OS !== "ios") setShowDatePicker(false);
  };

  const markAsPaid = async (id) => {
    const allData = await getUdhar();
    const updated = allData.map((u) =>
      u.id === id ? { ...u, paid: true } : u
    );
    await AsyncStorage.setItem("udhar", JSON.stringify(updated));
    loadData();
  };

  const renderItem = ({ item }) => {
    const totalAmount = item.items.reduce(
      (sum, p) => sum + Number(p.price) * p.qty,
      0
    );

    return (
      <View
        style={[
          styles.row,
          { borderLeftColor: filterPaid ? "#4CAF50" : "#FF9800" },
        ]}
      >
        <Text style={styles.nameText}>
          {item.name} — ₹{totalAmount}
        </Text>

        {item.items.map((p, idx) => (
          <Text
            key={`${item.id}-${p.product}-${idx}`}
            style={styles.productText}
          >
            • {p.product} — ₹{p.price} × {p.qty} = ₹
            {Number(p.price) * p.qty}
          </Text>
        ))}

        <Text style={styles.paidDate}>
          {filterPaid ? "Paid" : "Taken"} on:{" "}
          {format(new Date(item.date), "dd MMM yyyy")}
        </Text>

        {!filterPaid && (
          <TouchableOpacity
            style={styles.payButton}
            onPress={() => markAsPaid(item.id)}
          >
            <Text style={styles.payButtonText}>✅ Mark as Paid</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with date + filter */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateText}>
            📅 {format(selectedDate, "dd MMM yyyy")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            { backgroundColor: filterPaid ? "#4CAF50" : "#FF9800" },
          ]}
          onPress={() => setFilterPaid(!filterPaid)}
        >
          <Text style={styles.filterText}>
            {filterPaid ? "Showing Paid" : "Showing Pending"}
          </Text>
        </TouchableOpacity>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="calendar"
          onChange={onChangeDate}
        />
      )}

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {filterPaid ? "No paid udhar" : "No pending udhar"}
          </Text>
        }
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA", padding: 12 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  dateButton: {
    padding: 10,
    backgroundColor: "#2196F3",
    borderRadius: 8,
  },
  dateText: { color: "white", fontWeight: "700", fontSize: 16 },
  filterButton: {
    padding: 10,
    borderRadius: 8,
  },
  filterText: { color: "white", fontWeight: "700", fontSize: 16 },
  row: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    borderLeftWidth: 5,
    marginBottom: 8,
    backgroundColor: "white",
    borderRadius: 8,
  },
  nameText: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
    color: "#111",
  },
  productText: {
    fontSize: 16,
    marginLeft: 8,
    color: "#333",
  },
  paidDate: {
    fontSize: 14,
    marginTop: 6,
    color: "#666",
  },
  payButton: {
    marginTop: 8,
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  payButtonText: {
    color: "white",
    fontWeight: "700",
    fontSize: 16,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
    color: "#888",
  },
});
