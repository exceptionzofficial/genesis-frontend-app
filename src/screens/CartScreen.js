import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { Text, Button, IconButton, Surface, Divider } from 'react-native-paper';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag, ChevronRight } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { useCart } from '../context/CartContext';

const CartScreen = ({ navigation }) => {
  const { cart, removeFromCart, updateQuantity, total } = useCart();

  if (cart.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Surface style={styles.appBar} elevation={0}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.appBarTitle}>Your Cart</Text>
          <View style={{ width: 44 }} />
        </Surface>
        <View style={styles.emptyState}>
          <View style={styles.emptyIconBox}>
            <ShoppingBag size={64} color={Colors.muted} strokeWidth={1} />
          </View>
          <Text variant="headlineSmall" style={styles.emptyTitle}>Your cart is empty</Text>
          <Text variant="bodyMedium" style={styles.emptySub}>Looks like you haven't added any furniture to your cart yet.</Text>
          <Button 
            mode="contained" 
            onPress={() => navigation.navigate('Catalog')}
            style={styles.browseBtn}
            labelStyle={styles.browseBtnLabel}
          >
            Browse Collections
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Surface style={styles.appBar} elevation={0}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Shopping Cart ({cart.length})</Text>
        <View style={{ width: 44 }} />
      </Surface>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {cart.map((item, idx) => (
          <Surface key={`${item.productId}-${item.selectedColor}`} style={styles.cartItemCard} elevation={2}>
            <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
              <View style={styles.itemHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.itemColor}>{item.selectedColor || 'Default'}</Text>
                </View>
                <IconButton 
                  icon={() => <Trash2 size={18} color={Colors.danger} />} 
                  onPress={() => removeFromCart(item.productId, item.selectedColor)}
                  style={styles.trashBtn}
                />
              </View>
              
              <View style={styles.itemFooter}>
                <Text style={styles.itemPrice}>₹{item.price.toLocaleString()}</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity 
                    style={styles.stepBtn} 
                    onPress={() => updateQuantity(item.productId, item.selectedColor, item.quantity - 1)}
                  >
                    <Minus size={16} color={Colors.text} />
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>{item.quantity}</Text>
                  <TouchableOpacity 
                    style={styles.stepBtn} 
                    onPress={() => updateQuantity(item.productId, item.selectedColor, item.quantity + 1)}
                  >
                    <Plus size={16} color={Colors.text} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Surface>
        ))}
        
        <View style={styles.summarySection}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>₹{total.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery</Text>
            <Text style={[styles.summaryValue, { color: Colors.success }]}>FREE</Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalValue}>₹{total.toLocaleString()}</Text>
          </View>
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>

      <Surface style={styles.bottomBar} elevation={4}>
        <TouchableOpacity 
          style={styles.checkoutBtn} 
          onPress={() => navigation.navigate('CreateOrder', { initialCart: cart })}
          activeOpacity={0.9}
        >
          <View>
            <Text style={styles.checkoutLabel}>TOTAL AMOUNT</Text>
            <Text style={styles.checkoutPrice}>₹{total.toLocaleString()}</Text>
          </View>
          <View style={styles.checkoutAction}>
            <Text style={styles.checkoutText}>Checkout</Text>
            <ChevronRight size={20} color="#fff" strokeWidth={3} />
          </View>
        </TouchableOpacity>
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  centered: { justifyContent: 'center' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 45, paddingBottom: 15, backgroundColor: '#fff' },
  backBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  appBarTitle: { fontSize: 20, fontWeight: '900', color: Colors.text },
  content: { padding: 16 },
  cartItemCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 24, padding: 12, marginBottom: 16, alignItems: 'center' },
  itemImage: { width: 90, height: 90, borderRadius: 18, backgroundColor: Colors.background },
  itemInfo: { flex: 1, marginLeft: 16 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  itemName: { fontSize: 16, fontWeight: '900', color: Colors.text },
  itemColor: { fontSize: 13, color: Colors.muted, fontWeight: '700', marginTop: 2 },
  trashBtn: { margin: -8 },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  itemPrice: { fontSize: 16, fontWeight: '900', color: '#1A3324' },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background, borderRadius: 12, padding: 4 },
  stepBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  quantityText: { fontSize: 14, fontWeight: '900', width: 24, textAlign: 'center' },
  summarySection: { marginTop: 10, padding: 20, backgroundColor: '#fff', borderRadius: 28, elevation: 2 },
  summaryTitle: { fontSize: 17, fontWeight: '900', color: Colors.text, marginBottom: 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  summaryLabel: { color: Colors.secondary, fontWeight: '700' },
  summaryValue: { fontWeight: '800', color: Colors.text },
  divider: { marginVertical: 16, backgroundColor: '#f0f0f0' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 18, fontWeight: '900', color: Colors.text },
  totalValue: { fontSize: 22, fontWeight: '900', color: Colors.text },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  checkoutBtn: { backgroundColor: Colors.primary, borderRadius: 20, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 8, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10 },
  checkoutLabel: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.6)', letterSpacing: 1 },
  checkoutPrice: { fontSize: 17, fontWeight: '900', color: '#fff' },
  checkoutAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  checkoutText: { fontSize: 16, fontWeight: '900', color: '#fff' },
  emptyState: { alignItems: 'center', padding: 40, marginTop: -40 },
  emptyIconBox: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 24, borderWeight: 1, borderColor: '#eee' },
  emptyTitle: { fontWeight: '900', color: Colors.text, marginBottom: 12 },
  emptySub: { textAlign: 'center', color: Colors.muted, lineHeight: 20, marginBottom: 30 },
  browseBtn: { borderRadius: 16, paddingVertical: 8, backgroundColor: Colors.primary },
  browseBtnLabel: { fontWeight: '900', fontSize: 15 },
});

export default CartScreen;
