import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Image, TouchableOpacity, Dimensions, Modal, Alert } from 'react-native';
import { Text, Button, IconButton, Surface } from 'react-native-paper';
import { ArrowLeft, Minus, Plus, ShoppingCart, Zap, Package, X, Edit, Trash2 } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { productApi } from '../services/api';

import { useCart } from '../context/CartContext';

const { width, height } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const { addToCart } = useCart();
  const [selectedColor, setSelectedColor] = useState(product.colors && product.colors.length > 0 ? product.colors[0] : null);
  const [quantity, setQuantity] = useState(1);
  const [showPreview, setShowPreview] = useState(false);

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedColor);
    Alert.alert("Added", "Item has been added to your cart", [
      { text: "Go to Cart", onPress: () => navigation.navigate('Cart') },
      { text: "Continue", style: "cancel" }
    ]);
  };

  const handleBookNow = () => {
    addToCart(product, quantity, selectedColor);
    navigation.navigate('Cart');
  };

  const handleDelete = () => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to permanently remove this product?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            try {
              await productApi.delete(product._id);
              Alert.alert("Deleted", "Product removed successfully.");
              navigation.goBack();
            } catch (err) {
              Alert.alert("Error", "Could not delete product.");
            }
          }
        }
      ]
    );
  };

  const getProductImage = () => {
    if (selectedColor?.image && (selectedColor.image.startsWith('http') || selectedColor.image.startsWith('data:'))) {
      return selectedColor.image;
    }
    if (product.images && product.images.length > 0) {
      return product.images[0];
    }
    return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=500';
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <TouchableOpacity activeOpacity={0.9} onPress={() => setShowPreview(true)}>
            <Image 
              source={{ uri: getProductImage() }} 
              style={styles.mainImage} 
              resizeMode="cover"
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('ManageProduct', { editProduct: product })}>
              <Edit size={20} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { marginLeft: 12 }]} onPress={handleDelete}>
              <Trash2 size={20} color={Colors.danger} />
            </TouchableOpacity>
          </View>
        </View>

        <Modal visible={showPreview} transparent animationType="fade">
          <View style={styles.previewContainer}>
            <TouchableOpacity style={styles.closePreview} onPress={() => setShowPreview(false)}>
              <X size={30} color="#fff" />
            </TouchableOpacity>
            <Image 
              source={{ uri: getProductImage() }} 
              style={styles.previewImage} 
              resizeMode="contain" 
            />
          </View>
        </Modal>

        <View style={styles.infoSection}>
          <View style={styles.headerRow}>
            <Text variant="labelMedium" style={styles.category}>{product.category.toUpperCase()}</Text>
            <Text variant="headlineSmall" style={styles.price}>₹{product.basePrice.toLocaleString()}</Text>
          </View>
          
          <Text variant="headlineMedium" style={styles.title}>{product.name}</Text>
          <Text variant="bodyMedium" style={styles.description}>
            {product.description || 'Premium design with high-quality materials, perfect for any modern home.'}
          </Text>

          {product.colors && product.colors.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SELECT COLOR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorList}>
                {product.colors.map((c, i) => (
                  <TouchableOpacity 
                    key={i} 
                    style={styles.colorItem} 
                    onPress={() => setSelectedColor(c)}
                  >
                    <View style={[
                      styles.colorCircle, 
                      { backgroundColor: c.hex },
                      selectedColor?.name === c.name && styles.selectedCircle
                    ]} />
                    <Text style={[
                      styles.colorLabel,
                      selectedColor?.name === c.name && styles.selectedLabel
                    ]}>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>QUANTITY</Text>
            <View style={styles.quantityRow}>
              <View style={styles.stepper}>
                <IconButton 
                  icon={() => <Minus size={20} color={Colors.text} />} 
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  style={styles.stepBtn}
                />
                <Text style={styles.quantityText}>{quantity}</Text>
                <IconButton 
                  icon={() => <Plus size={20} color={Colors.text} />} 
                  onPress={() => setQuantity(quantity + 1)}
                  style={styles.stepBtn}
                />
              </View>
              {product.stockEnabled !== false && (
                <Text style={styles.stockText}>{product.stock} in stock</Text>
              )}
            </View>
          </View>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      <Surface style={styles.bottomBar} elevation={4}>
        <Button 
          mode="outlined" 
          onPress={handleAddToCart}
          style={styles.cartBtn}
          icon={() => <ShoppingCart size={20} color={Colors.primary} />}
          labelStyle={styles.cartBtnLabel}
        >
          Add to Cart
        </Button>
        <Button 
          mode="contained" 
          onPress={handleBookNow}
          style={styles.bookBtn}
          icon={() => <Zap size={20} color="#fff" />}
          labelStyle={styles.bookBtnLabel}
        >
          Book Now
        </Button>
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  imageContainer: { width: width, height: width * 0.9, position: 'relative' },
  mainImage: { width: '100%', height: '100%' },
  backBtn: { position: 'absolute', top: 50, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
  infoSection: { padding: 24, borderTopLeftRadius: 36, borderTopRightRadius: 36, marginTop: -30, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  category: { color: Colors.primary, fontWeight: '800', letterSpacing: 1 },
  price: { fontWeight: '900', color: Colors.text },
  title: { fontWeight: '900', color: Colors.text, marginBottom: 16, fontFamily: 'serif' },
  description: { color: Colors.secondary, lineHeight: 22, marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '900', color: Colors.muted, marginBottom: 16, letterSpacing: 1 },
  colorList: { flexDirection: 'row' },
  colorItem: { alignItems: 'center', marginRight: 20 },
  colorCircle: { width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: '#f0f0f0' },
  selectedCircle: { borderColor: Colors.primary, transform: [{ scale: 1.1 }] },
  colorLabel: { marginTop: 8, fontSize: 11, fontWeight: '700', color: Colors.muted },
  selectedLabel: { color: Colors.text },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F0', borderRadius: 16, paddingHorizontal: 4 },
  stepBtn: { margin: 0 },
  quantityText: { fontSize: 18, fontWeight: '900', width: 30, textAlign: 'center' },
  stockText: { color: Colors.muted, fontWeight: '600', fontSize: 13 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingVertical: 20, flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  cartBtn: { flex: 1, borderRadius: 16, borderColor: Colors.primary, borderWidth: 1.5 },
  cartBtnLabel: { color: Colors.primary, fontWeight: '900' },
  bookBtn: { flex: 1, borderRadius: 16, backgroundColor: Colors.secondary },
  bookBtnLabel: { fontWeight: '900' },
  previewContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  closePreview: { position: 'absolute', top: 50, right: 20, zIndex: 10 },
  previewImage: { width: width, height: height * 0.8 },
  topActions: { position: 'absolute', top: 50, right: 20, flexDirection: 'row' },
  actionBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.86)', alignItems: 'center', justifyContent: 'center', elevation: 2 },
});

export default ProductDetailScreen;
