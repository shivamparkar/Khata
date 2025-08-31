import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import SideBar from "./navigation/SideBar";

export default function App() {
  return (
    <NavigationContainer>
      <SideBar />
    </NavigationContainer>
  );
}
