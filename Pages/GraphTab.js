import React, { useState, useEffect } from "react";
import { View, Dimensions, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { PieChart } from "react-native-chart-kit";
import { getProducts } from "../utils/storage";
import { isSameDay, isSameWeek, isSameMonth, parseISO } from "date-fns";

export default function GraphTab() {
  const [pieData, setPieData] = useState([]);
  const [filter, setFilter] = useState("day");

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    const products = await getProducts();
    const now = new Date();

    const filtered = products.filter((p) => {
      const saleDate = parseISO(p.date);
      if (filter === "day") return isSameDay(saleDate, now);
      if (filter === "week") return isSameWeek(saleDate, now);
      if (filter === "month") return isSameMonth(saleDate, now);
      return true;
    });

    if (filtered.length === 0) {
      setPieData([]);
      return;
    }

    const totals = {};
    let grandTotal = 0;
    filtered.forEach((p) => {
      if (!totals[p.product]) totals[p.product] = 0;
      totals[p.product] += p.qty;
      grandTotal += p.qty;
    });

    // Softer but distinct colors
const colors = [
  "#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f",
  "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ab",
  "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd",
  "#8c564b", "#e377c2", "#7f7f7f", "#bcbd22", "#17becf"
];



    // Sort largest to smallest for easier scanning
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);

    const pieArray = sorted.map(([name, qty], index) => ({
      name,
      population: qty,
      percentage: ((qty / grandTotal) * 100).toFixed(1),
      color: colors[index % colors.length],
    }));

    setPieData(pieArray);
  };

  const chartConfig = {
    backgroundColor: "#fff",
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: () => "#000",
    labelColor: () => "#000",
  };

  return (
    <ScrollView style={{ flex: 1, padding: 12 }}>
      {/* Filter Buttons */}
      <View style={styles.filterRow}>
        {["day", "week", "month"].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {pieData.length > 0 ? (
        <>
          <Text style={styles.chartTitle}>
            Sales Share by Product ({filter})
          </Text>
          <View style={styles.chartWrapper}>
          <PieChart
            data={pieData.map(item => ({
              name: "", // hide built-in legend
              population: item.population,
              color: item.color,
            }))}
            width={Dimensions.get("window").width * 0.9}
            height={300}
           
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="100"
            absolute
            hasLegend={false}
          />
          </View>

          {/* Custom Legend */}
          <View style={styles.legendContainer}>
            {pieData.map((item, index) => (
              <View key={index} style={styles.legendItem}>
                <View style={[styles.colorBox, { backgroundColor: item.color }]} />
                <Text style={styles.legendText}>
                  {item.name} – {item.population} ({item.percentage}%)
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <Text style={styles.noData}>No sales data for this {filter}.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 14,
  },
  filterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#e0e0e0",
    marginHorizontal: 5,
  },
  filterBtnActive: {
    backgroundColor: "#007bff",
  },
  filterText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  filterTextActive: {
    color: "#fff",
  },
  chartTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 10,
    textAlign: "center",
    color: "#222",
  },
  chartWrapper: {
  alignItems: "center", // centers chart horizontally
  marginVertical: 10,
},
  noData: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
    marginTop: 20,
  },
  legendContainer: {
    marginTop: 19,
    marginBottom: 29,
    paddingHorizontal: 10,
    alignSelf: "center",
    width: "95%",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    fontSize: 17,
    marginBottom: 10, // more breathing room
  },
  colorBox: {
    width: 18,
    height: 18,
    marginRight: 10,
    borderRadius: 9, // rounded for softer look
  },
  legendText: {
    fontSize: 20,
    color: "#333",
  },
});
