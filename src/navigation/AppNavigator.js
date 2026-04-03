import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LayoutDashboard, Package, ShoppingCart, User, ClipboardList, Settings } from 'lucide-react-native';
import { Colors } from '../theme/colors';

// Screens
import DashboardScreen from '../screens/DashboardScreen';
import CatalogScreen from '../screens/CatalogScreen';
import OrderScreen from '../screens/OrderScreen';
import StockScreen from '../screens/StockScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CreateOrderScreen from '../screens/CreateOrderScreen';
import ManageProductScreen from '../screens/ManageProductScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import SplashScreen from '../screens/SplashScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => {
        let iconName;
        if (route.name === 'Home') iconName = LayoutDashboard;
        else if (route.name === 'Catalog') iconName = Package;
        else if (route.name === 'Orders') iconName = ShoppingCart;
        else if (route.name === 'Stock') iconName = ClipboardList;
        else if (route.name === 'Settings') iconName = Settings;
        
        const Icon = iconName;
        return <Icon color={color} size={size} strokeWidth={2.5} />;
      },
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.secondary,
      headerShown: false,
      tabBarStyle: {
        height: 75, // Increased height
        paddingBottom: 15, // Increased bottom padding for 3-button compatibility
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        backgroundColor: Colors.card,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      tabBarLabelStyle: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.2,
      },
    })}
  >
    <Tab.Screen name="Home" component={DashboardScreen} />
    <Tab.Screen name="Catalog" component={CatalogScreen} />
    <Tab.Screen name="Orders" component={OrderScreen} />
    <Tab.Screen name="Stock" component={StockScreen} />
    <Tab.Screen name="Settings" component={ProfileScreen} />
  </Tab.Navigator>
);

const AppNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerStyle: { backgroundColor: Colors.card }, headerTitleStyle: { fontWeight: 'bold' } }}>
      <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="CreateOrder" component={CreateOrderScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ManageProduct" component={ManageProductScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Cart" component={CartScreen} options={{ headerShown: false }} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
