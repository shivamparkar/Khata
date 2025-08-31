// Pages/ProductScreen.js
import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import AddUdharScreen from './AddUdharScreen';
import PaidUdharScreen from './PaidUdharScreen';
import PendingUdharScreen from './PendingUdharScreen';
const Tab = createMaterialTopTabNavigator();

export default function ProductScreen() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Add Udhar" component={AddUdharScreen} />
       <Tab.Screen name="Status" component={PaidUdharScreen} />
      
    </Tab.Navigator>
  );
}
