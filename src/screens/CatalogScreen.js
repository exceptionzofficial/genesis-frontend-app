import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Searchbar, Chip, FAB, Card, ActivityIndicator, Badge } from 'react-native-paper';
import { Package, Plus, ShoppingCart } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { productApi } from '../services/api';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import LinearGradient from 'react-native-linear-gradient';

// Dynamic categories derived from products
const DEFAULT_CATEGORIES = ["All", "Sofa", "Bed", "Dining Tables", "Office Chair", "Mattress", "Visitor Chair", "Wardrobes", "Plastic Chairs", "Steel"];

const CatalogScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { cart } = useCart();

  const fetchProducts = async () => {
    try {
      const res = await productApi.getAll();
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const dynamicCategories = [
    ...new Set([
      ...DEFAULT_CATEGORIES,
      ...products.map(p => p.category)
    ])
  ].filter(Boolean);

  const filteredData = products.filter(p => 
    (category === "All" || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderProduct = ({ item }) => (
    <Card style={styles.productCard} onPress={() => navigation.navigate('ProductDetail', { product: item })}>
      <View style={styles.imageOverlay}>
        <Card.Cover 
          source={{ uri: item.images && item.images.length > 0 ? item.images[0] : 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=500' }} 
          style={styles.cardImage} 
        />
        {item.stockEnabled !== false && item.stock <= (item.alertThreshold || 5) && (
          <View style={styles.stockBadge}>
            <Text style={styles.stockBadgeText}>LOW STOCK</Text>
          </View>
        )}
      </View>
      <Card.Content style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text variant="labelSmall" style={styles.productCat}>{item.category.toUpperCase()}</Text>
          {item.colors && item.colors.length > 0 && (
            <View style={styles.colorDots}>
              {item.colors.slice(0, 3).map((c, i) => (
                <View key={i} style={[styles.colorDot, { backgroundColor: c.hex }]} />
              ))}
              {item.colors.length > 3 && <Text style={styles.moreColors}>+{item.colors.length - 3}</Text>}
            </View>
          )}
        </View>
        <Text variant="titleMedium" style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.priceRow}>
          <Text variant="titleLarge" style={styles.productPrice}>₹{(item.basePrice || 0).toLocaleString()}</Text>
          {item.stockEnabled !== false && (
            <View style={styles.stockInfo}>
              <Package size={12} color={Colors.muted} />
              <Text style={styles.stockText}>{item.stock}</Text>
            </View>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Header 
        title="Furniture Catalog" 
        subtitle="Inventory Search" 
        rightAction={
          <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.cartHeaderBtn}>
            <ShoppingCart size={24} color="#fff" />
            {cart.length > 0 && <Badge size={16} style={styles.cartBadge}>{cart.length}</Badge>}
          </TouchableOpacity>
        }
      />
      
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search collections..."
          onChangeText={setSearch}
          value={search}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          iconColor={Colors.primary}
          placeholderTextColor={Colors.muted}
        />
      </View>

      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={dynamicCategories}
          keyExtractor={item => item}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => (
            <Chip 
              selected={category === item} 
              onPress={() => setCategory(item)}
              style={[styles.chip, category === item && styles.selectedChip]}
              textStyle={[styles.chipText, category === item && styles.selectedChipText]}
              showSelectedOverlay
            >
              {item}
            </Chip>
          )}
        />
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}><ActivityIndicator color={Colors.primary} /></View>
      ) : (
        <FlatList
          data={filteredData}
          renderItem={renderProduct}
          keyExtractor={item => item._id}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={styles.emptyText}>No products found in this category.</Text>}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        />
      )}

      <TouchableOpacity 
        onPress={() => navigation.navigate('ManageProduct')}
        style={styles.fabContainer}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.primaryDark]}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Plus size={24} color="#fff" strokeWidth={3} />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchContainer: { paddingHorizontal: 20, marginTop: -10, marginBottom: 16 },
  searchBar: { borderRadius: 16, backgroundColor: Colors.card, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  searchInput: { fontSize: 15, fontWeight: '600' },
  categoryContainer: { marginBottom: 12 },
  categoryList: { paddingHorizontal: 16, gap: 10 },
  chip: { backgroundColor: Colors.card, borderRadius: 12, borderWidth: 1, borderColor: '#eee' },
  selectedChip: { backgroundColor: Colors.primary },
  chipText: { color: Colors.secondary, fontWeight: '700', fontSize: 13 },
  selectedChipText: { color: '#fff' },
  listContainer: { padding: 12, paddingBottom: 100 },
  productCard: { width: '47%', margin: '1.5%', backgroundColor: Colors.card, borderRadius: 24, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 },
  imageOverlay: { position: 'relative' },
  cardImage: { height: 160, borderRadius: 0 },
  stockBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: Colors.danger, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  stockBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900' },
  cardContent: { padding: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  colorDots: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  colorDot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
  moreColors: { fontSize: 8, fontWeight: '700', color: Colors.muted },
  productCat: { color: Colors.primary, fontWeight: '800', fontSize: 10, letterSpacing: 0.5 },
  productName: { color: Colors.text, fontWeight: '800', marginTop: 4, fontSize: 15 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  productPrice: { color: Colors.text, fontWeight: '900', fontSize: 18 },
  stockInfo: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.background, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  stockText: { color: Colors.secondary, fontSize: 11, fontWeight: '700' },
  emptyText: { textAlign: 'center', marginTop: 80, color: Colors.muted, fontSize: 15, fontWeight: '600' },
  fabContainer: { position: 'absolute', margin: 24, right: 0, bottom: 0, elevation: 8, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  fabGradient: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cartHeaderBtn: { padding: 8, position: 'relative' },
  cartBadge: { position: 'absolute', top: 4, right: 4, backgroundColor: Colors.warning, color: '#000', fontWeight: '900' },
});

export default CatalogScreen;
