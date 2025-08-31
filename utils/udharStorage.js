import AsyncStorage from "@react-native-async-storage/async-storage";

const UDHAR_KEY = "udhar";

export const getUdhar = async () => {
  try {
    const stored = await AsyncStorage.getItem(UDHAR_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.warn("Invalid Udhar data in storage", e);
    return [];
  }
};


export const saveUdhar = async (list) => {
  await AsyncStorage.setItem(UDHAR_KEY, JSON.stringify(list));
};

export const addUdhar = async (entry) => {
  const list = await getUdhar();
  list.push(entry);
  await saveUdhar(list);
};

export const markUdharPaid = async (id) => {
  const list = await getUdhar();
  const updated = list.map((item) =>
    item.id === id ? { ...item, paid: true } : item
  );
  await saveUdhar(updated);
};



// // export const clearAll = async () => {
// //   try {
// //     await AsyncStorage.clear();
// //     console.log("✅ All AsyncStorage data cleared!");
// //   } catch (e) {
// //     console.error("❌ Failed to clear storage", e);
// //   }
// // };

//clearAll();