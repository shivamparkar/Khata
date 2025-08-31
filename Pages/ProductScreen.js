// Pages/ProductScreen.js
import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import AddProductTab from './AddProductTab';
import HistoryTab from './HistoryTab';
import GraphTab from './GraphTab';

const Tab = createMaterialTopTabNavigator();

export default function ProductScreen() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Add Product" component={AddProductTab} />
      <Tab.Screen name="History" component={HistoryTab} />
      <Tab.Screen name="Graph" component={GraphTab} />
    </Tab.Navigator>
  );
}
