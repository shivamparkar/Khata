import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from "react-native";
import { format, parseISO, isToday, isYesterday, subDays } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { Calendar } from "react-native-calendars";
import { getProducts } from "../utils/storage";
import { useFocusEffect } from "@react-navigation/native";

export default function HistoryTab() {
  const [groupedSales, setGroupedSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  useFocusEffect(
  useCallback(() => {
    loadHistory();
  }, [])
);

  const loadHistory = async () => {
    const sales = await getProducts();
    const grouped = sales.reduce((acc, sale) => {
      if (!acc[sale.date]) acc[sale.date] = [];
      acc[sale.date].push(sale);
      return acc;
    }, {});

    const sorted = Object.keys(grouped)
      .sort((a, b) => new Date(b) - new Date(a))
      .map((date) => ({
        date,
        items: grouped[date],
        total: grouped[date].reduce(
          (sum, s) => sum + (s.price || 0) * (s.qty || 0),
          0
        ),
      }));

    setGroupedSales(sorted);
    setFilteredSales(sorted);
  };

  const getDateLabel = (dateStr) => {
    const dateObj = parseISO(dateStr);
    if (isToday(dateObj)) return "Today";
    if (isYesterday(dateObj)) return "Yesterday";
    if (dateStr === subDays(new Date(), 2).toISOString().split("T")[0])
      return "Day Before Yesterday";
    return format(dateObj, "EEEE dd MMMM yyyy");
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    const match = groupedSales.filter((g) => g.date === day.dateString);
    setFilteredSales(match.length > 0 ? match : []);
    setShowCalendar(false);
  };

  const clearFilter = () => {
    setSelectedDate(null);
    setFilteredSales(groupedSales);
  };

  const renderSaleItem = (sale) => (
    <View style={styles.saleRow}>
      {/* {sale.imageUri ? (
        <Image source={{ uri: sale.imageUri }} style={styles.saleImage} />
      ) : (
        <View style={styles.placeholderIcon}>
          <Ionicons name="image-outline" size={28} color="#aaa" />
        </View>
      )} */}
      <Text style={styles.saleText}>
        <Text style={{ fontWeight: "bold" }}>{sale.product}</Text>   – ₹
        {sale.price} × {sale.qty} = ₹{sale.price * sale.qty}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Calendar Toggle */}
      <View style={styles.calendarRow}>
        <TouchableOpacity
          style={styles.calendarButton}
          onPress={() => setShowCalendar(!showCalendar)}
        >
          <Ionicons name="calendar-outline" size={20} color="#fff" />
          <Text style={styles.calendarButtonText}>
            {showCalendar ? "Hide Calendar" : "Pick Date"}
          </Text>
        </TouchableOpacity>
        {selectedDate && (
          <TouchableOpacity style={styles.clearButton} onPress={clearFilter}>
            <Ionicons name="close-circle-outline" size={20} color="#fff" />
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {showCalendar && (
        <Calendar
          onDayPress={handleDayPress}
          markedDates={{
            [selectedDate]: { selected: true, selectedColor: "#007bff" },
          }}
        />
      )}


      <FlatList
        data={filteredSales}
        keyExtractor={(item) => item.date}
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.dateGroup,
              { backgroundColor: index % 2 === 0 ? "#ffffff" : "#f0f6ff" },
            ]}
          >
            <Text style={styles.dateHeader}>{getDateLabel(item.date)}</Text>
            {item.items.map((sale, idx) => (
              <View key={idx}>{renderSaleItem(sale)}</View>
            ))}
            <Text style={styles.total}>Total: ₹{item.total}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {selectedDate
              ? "No sales found for this date."
              : "No sales history available."}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 14, backgroundColor: "#f9f9f9" },

  calendarRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 10,
  },
  calendarButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007bff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  calendarButtonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 6,
    fontSize: 16,
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dc3545",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  clearButtonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 6,
    fontSize: 16,
  },

  dateGroup: {
    padding: 16,
    borderRadius: 10,
    marginBottom: 14,
    elevation: 1,
  },
  dateHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#0056b3",
  },

  saleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  saleImage: {
    width: 50,
    height: 50,
    marginRight: 14, // more breathing room from text
    borderRadius: 5,
  },
  placeholderIcon: {
    width: 50,
    height: 50,
    marginRight: 14,
    borderRadius: 5,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  saleText: {
    fontSize: 18,
    color: "#222",
    lineHeight: 26,
    flexShrink: 1,
  },

  total: {
    marginTop: 8,
    fontWeight: "bold",
    fontSize: 20,
    textAlign: "right",
    color: "#000",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    fontSize: 18,
    color: "#666",
  },
});
