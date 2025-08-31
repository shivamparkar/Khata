import AsyncStorage from "@react-native-async-storage/async-storage";



export const getProducts = async () => {
  const stored = await AsyncStorage.getItem("products");

  return stored ? JSON.parse(stored) : [];
};

export const saveProducts = async (products) => {
  await AsyncStorage.setItem("products", JSON.stringify(products));
};


export const clearAll = async () => {
  try {
    await AsyncStorage.clear();
    console.log("✅ All AsyncStorage data cleared!");
  } catch (e) {
    console.error("❌ Failed to clear storage", e);
  }
};

//clearAll();
