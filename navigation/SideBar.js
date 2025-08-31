import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import ProductScreen from "../Pages/ProductScreen";
import UdharTab from "../Pages/UdharTab";

const Drawer = createDrawerNavigator();

export default function SideBar() {
  return (
    <Drawer.Navigator
      initialRouteName="Product"
      screenOptions={{
        drawerContentContainerStyle: {
          paddingTop: 115, 
        },
        drawerStyle: {
          backgroundColor: "#F5F7FA", 
          width: 280,
        },
        drawerLabelStyle: {
          fontSize: 18,
          fontWeight: "600",
          letterSpacing: 0.3,
        },
        drawerActiveTintColor: "#FFFFFF", 
        drawerInactiveTintColor: "#2C3E50",
        drawerActiveBackgroundColor: "#4A90E2", 
        drawerItemStyle: {
          borderRadius: 10,
          marginHorizontal: 10,
          marginVertical: 6,
          paddingVertical: 6,
        },
        headerStyle: {
          backgroundColor: "#4A90E2",
        },
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontSize: 20,
          fontWeight: "700",
          letterSpacing: 0.5,
        },
        sceneContainerStyle: {
          backgroundColor: "#FAFCFF",
          paddingTop: 8,
        },
      }}
    >
      <Drawer.Screen name="Product" component={ProductScreen} />
      <Drawer.Screen name="Udhar" component={UdharTab} />
    </Drawer.Navigator>
  );
}
