import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { Text, TextInput, Button, Card, Divider, Surface } from 'react-native-paper';
import { ArrowLeft, User, Phone, MapPin, Calendar, CreditCard, ChevronRight } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../theme/colors';
import { orderApi } from '../services/api';
import { useCart } from '../context/CartContext';

const CreateOrderScreen = ({ route, navigation }) => {
  const { initialCart } = route.params || {};
  const { clearCart } = useCart();
  
  const formatDate = (date) => date.toISOString().split('T')[0];
  
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customer, setCustomer] = useState({ 
    name: '', 
    phone: '', 
    address: '', 
    deliveryDate: formatDate(new Date()) 
  });
  const [cart, setCart] = useState(initialCart || []);
  const [paymentType, setPaymentType] = useState('advance'); // 'advance' or 'full'
  const [advanceAmount, setAdvanceAmount] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [loading, setLoading] = useState(false);

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
      setCustomer({ ...customer, deliveryDate: formatDate(selectedDate) });
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal - Number(discount || 0);
  const remaining = total - Number(advanceAmount || 0);

  const handleSubmit = async () => {
    if (!customer.name || !customer.phone || cart.length === 0) {
      Alert.alert("Error", "Please fill customer details and items");
      return;
    }
    setLoading(true);
    try {
      const orderData = {
        customerName: customer.name,
        phone: customer.phone,
        address: customer.address,
        deliveryDate: customer.deliveryDate,
        items: cart.map(item => ({
          productId: item.productId,
          productName: item.name,
          colorName: item.selectedColor || 'Default',
          quantity: item.quantity,
          unitPrice: item.price
        })),
        totalAmount: subtotal,
        discount: Number(discount),
        advancePaid: paymentType === 'full' ? total : Number(advanceAmount),
        remainingBalance: paymentType === 'full' ? 0 : remaining,
        paymentStatus: paymentType === 'full' ? 'completed' : 'partial'
      };
      const res = await orderApi.create(orderData);
      clearCart();
      Alert.alert("Success", "Booking Confirmed! Order ID generated and cart cleared.");
      navigation.navigate('OrderDetail', { orderId: res.data._id });
    } catch (err) {
      console.error("Order Creation Error:", err.response?.data || err.message);
      Alert.alert("Error", `Failed to confirm booking: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <Surface style={styles.appBar} elevation={0}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.appBarTitle}>Checkout</Text>
        <View style={{ width: 44 }} />
      </Surface>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>Customer Details</Text>
          <TextInput
            placeholder="Customer Name"
            value={customer.name}
            onChangeText={t => setCustomer({ ...customer, name: t })}
            style={styles.input}
            mode="flat"
            underlineColor="transparent"
          />
          <TextInput
            placeholder="Phone Number"
            value={customer.phone}
            onChangeText={t => setCustomer({ ...customer, phone: t })}
            keyboardType="phone-pad"
            style={styles.input}
            mode="flat"
            underlineColor="transparent"
          />
          <TextInput
            placeholder="Delivery Address"
            value={customer.address}
            onChangeText={t => setCustomer({ ...customer, address: t })}
            multiline
            numberOfLines={2}
            style={[styles.input, { height: 80 }]}
            mode="flat"
            underlineColor="transparent"
          />
          <TouchableOpacity style={styles.datePicker} onPress={() => setShowDatePicker(true)}>
            <View style={{ flex: 1, paddingLeft: 12 }}>
              <Text style={{ color: customer.deliveryDate ? Colors.text : Colors.muted, fontWeight: '700' }}>
                {customer.deliveryDate || 'Select Date'}
              </Text>
            </View>
            <Calendar size={20} color={Colors.text} />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onDateChange}
              minimumDate={new Date()}
            />
          )}
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>Cart Items ({cart.length})</Text>
          {cart.map((item, idx) => (
            <View key={idx} style={styles.cartItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>{item.selectedColor || 'Default'} • ₹{item.price.toLocaleString()} × {item.quantity}</Text>
              </View>
              <Text style={styles.itemTotal}>₹{(item.price * item.quantity).toLocaleString()}</Text>
            </View>
          ))}
          <Divider style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>₹{subtotal.toLocaleString()}</Text>
          </View>
          {Number(discount) > 0 && (
            <View style={[styles.totalRow, { marginTop: 8 }]}>
              <Text style={[styles.totalLabel, { fontSize: 14, color: Colors.danger }]}>Discount</Text>
              <Text style={[styles.totalValue, { fontSize: 16, color: Colors.danger }]}>- ₹{Number(discount).toLocaleString()}</Text>
            </View>
          )}
          <View style={[styles.totalRow, { marginTop: 12 }]}>
            <Text style={[styles.totalLabel, { fontSize: 20 }]}>Grand Total</Text>
            <Text style={[styles.totalValue, { fontSize: 22, color: '#1A3324' }]}>₹{total.toLocaleString()}</Text>
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>Payment</Text>
          
          <View style={styles.advanceInputSection}>
            <Text style={styles.smallLabel}>Discount Amount</Text>
            <TextInput
              value={discount}
              onChangeText={setDiscount}
              keyboardType="numeric"
              style={styles.input}
              mode="flat"
              underlineColor="transparent"
            />
          </View>

          <View style={styles.paymentToggles}>
            <TouchableOpacity 
              style={[styles.paymentToggle, paymentType === 'advance' && styles.paymentActive]}
              onPress={() => setPaymentType('advance')}
            >
              <Text style={[styles.paymentToggleText, paymentType === 'advance' && styles.paymentActiveText]}>Advance Payment</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.paymentToggle, paymentType === 'full' && styles.paymentActive]}
              onPress={() => {
                setPaymentType('full');
                setAdvanceAmount(total.toString());
              }}
            >
              <Text style={[styles.paymentToggleText, paymentType === 'full' && styles.paymentActiveText]}>Full Payment</Text>
            </TouchableOpacity>
          </View>

          {paymentType === 'advance' && (
            <View style={styles.advanceInputSection}>
              <Text style={styles.smallLabel}>Advance Amount</Text>
              <TextInput
                value={advanceAmount}
                onChangeText={setAdvanceAmount}
                keyboardType="numeric"
                style={styles.input}
                mode="flat"
                underlineColor="transparent"
              />
              <Text style={styles.remainingText}>Remaining: ₹{remaining.toLocaleString()}</Text>
            </View>
          )}
        </Card>

        <Button 
          mode="contained" 
          onPress={handleSubmit} 
          loading={loading}
          style={styles.submitBtn}
          contentStyle={styles.submitBtnContent}
          labelStyle={styles.submitBtnLabel}
        >
          Create Order
        </Button>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  </View>
);
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 45, paddingBottom: 15, backgroundColor: '#fff' },
  backBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  appBarTitle: { fontSize: 20, fontWeight: '900', color: Colors.text },
  content: { padding: 16 },
  sectionCard: { padding: 16, borderRadius: 24, backgroundColor: '#fff', marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
  sectionHeader: { fontSize: 16, fontWeight: '900', color: Colors.text, marginBottom: 16 },
  input: { backgroundColor: '#F3F4F6', marginBottom: 16, borderRadius: 16, paddingHorizontal: 4 },
  datePicker: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 16, paddingRight: 16, marginBottom: 16, height: 54 },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  itemName: { fontSize: 15, fontWeight: '800', color: Colors.text },
  itemMeta: { fontSize: 13, color: Colors.muted, marginTop: 2, fontWeight: '600' },
  itemTotal: { fontSize: 16, fontWeight: '900', color: Colors.text },
  divider: { marginVertical: 16, backgroundColor: '#f0f0f0' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 18, fontWeight: '900', color: Colors.text },
  totalValue: { fontSize: 20, fontWeight: '900', color: '#1A3324' },
  paymentToggles: { flexDirection: 'row', backgroundColor: '#F3F4F6', padding: 4, borderRadius: 16, marginBottom: 16 },
  paymentToggle: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12 },
  paymentActive: { backgroundColor: '#1A3324', elevation: 4 },
  paymentToggleText: { fontSize: 13, fontWeight: '800', color: Colors.secondary },
  paymentActiveText: { color: '#fff' },
  smallLabel: { fontSize: 12, fontWeight: '800', color: Colors.muted, marginBottom: 8 },
  remainingText: { fontSize: 12, fontWeight: '700', color: Colors.muted, marginTop: -8 },
  submitBtn: { borderRadius: 16, backgroundColor: '#1A3324', marginTop: 10 },
  submitBtnContent: { paddingVertical: 12 },
  submitBtnLabel: { fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },
});

export default CreateOrderScreen;
