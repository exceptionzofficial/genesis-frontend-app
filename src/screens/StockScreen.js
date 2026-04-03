import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Text } from 'react-native-paper';
import { Package, AlertTriangle, ChevronDown, ChevronUp, Layers } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { productApi } from '../services/api';
import Header from '../components/Header';

const MAX_STOCK_FOR_BAR = 50; // Max stock for the progress bar scale

const StockScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [expandedId, setExpandedId] = useState(null);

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

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchProducts();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const managedProducts = products.filter(p => p.stockEnabled !== false);
  const lowStockItems = managedProducts.filter(p => p.stock <= (p.alertThreshold || 5));
  const filtered = activeTab === 'All' ? managedProducts : lowStockItems;
  const totalUnits = managedProducts.reduce((sum, p) => sum + p.stock, 0);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getBarColor = (stock, threshold) => {
    if (stock <= threshold) return '#DC2626';
    if (stock <= threshold * 2) return '#D97706';
    return Colors.primary;
  };

  const getBarWidth = (stock) => {
    const percentage = Math.min((stock / MAX_STOCK_FOR_BAR) * 100, 100);
    return `${Math.max(percentage, 3)}%`;
  };

  const renderProduct = ({ item }) => {
    const isLow = item.stock <= (item.alertThreshold || 5);
    const isExpanded = expandedId === item._id;
    const barColor = getBarColor(item.stock, item.alertThreshold || 5);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.card, isLow && styles.cardLow]}
        onPress={() => toggleExpand(item._id)}
      >
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.productName}>{item.name}</Text>
            <Text style={styles.productMeta}>
              {item.category} • Alert at {item.alertThreshold || 5}
            </Text>
          </View>
          <View style={styles.stockCountArea}>
            <Text style={[styles.stockCount, isLow && { color: '#DC2626' }]}>
              {item.stock}
            </Text>
            {isExpanded ? (
              <ChevronUp size={18} color={Colors.muted} />
            ) : (
              <ChevronDown size={18} color={Colors.muted} />
            )}
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.barContainer}>
          <View style={[styles.barFill, { width: getBarWidth(item.stock), backgroundColor: barColor }]} />
        </View>

        {/* Low Stock Warning */}
        {isLow && (
          <View style={styles.warningRow}>
            <AlertTriangle size={14} color="#DC2626" />
            <Text style={styles.warningText}>
              Below threshold ({item.alertThreshold || 5})
            </Text>
          </View>
        )}

        {/* Expanded Details */}
        {isExpanded && (
          <View style={styles.expandedSection}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Base Price</Text>
              <Text style={styles.detailValue}>₹{item.basePrice?.toLocaleString()}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Current Stock</Text>
              <Text style={styles.detailValue}>{item.stock} units</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Alert Threshold</Text>
              <Text style={styles.detailValue}>{item.alertThreshold || 5} units</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Stock Value</Text>
              <Text style={styles.detailValue}>₹{(item.stock * item.basePrice).toLocaleString()}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Colors Available</Text>
              <Text style={styles.detailValue}>{item.colors?.length || 0}</Text>
            </View>
            <TouchableOpacity
              style={styles.viewProductBtn}
              onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
            >
              <Text style={styles.viewProductText}>View Product →</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Header 
        title="Inventory"
        subtitle={`${totalUnits} total units across ${managedProducts.length} products`}
      />

      {/* Filter Tabs */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'All' && styles.tabActive]}
          onPress={() => setActiveTab('All')}
        >
          <Layers size={14} color={activeTab === 'All' ? '#fff' : Colors.primary} />
          <Text style={[styles.tabText, activeTab === 'All' && styles.tabTextActive]}>
            All ({managedProducts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Low' && styles.tabActiveDanger]}
          onPress={() => setActiveTab('Low')}
        >
          <AlertTriangle size={14} color={activeTab === 'Low' ? '#fff' : Colors.primary} />
          <Text style={[styles.tabText, activeTab === 'Low' && styles.tabTextActive]}>
            Low Stock ({lowStockItems.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderProduct}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Package size={48} color={Colors.muted} />
              <Text style={styles.emptyText}>
                {activeTab === 'Low' ? 'No low stock items!' : 'No products found.'}
              </Text>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primary,
    fontFamily: 'serif',
  },
  headerSub: {
    fontSize: 13,
    color: Colors.muted,
    fontWeight: '600',
    marginTop: 4,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F0',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    gap: 6,
  },
  tabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabActiveDanger: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
  },
  tabTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#F0F2F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
  },
  cardLow: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FFF5F5',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  productName: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.primary,
  },
  productMeta: {
    fontSize: 13,
    color: Colors.muted,
    fontWeight: '600',
    marginTop: 3,
  },
  stockCountArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stockCount: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.primary,
  },
  barContainer: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginTop: 14,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  warningText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#DC2626',
  },
  expandedSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F0',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.muted,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
  },
  viewProductBtn: {
    backgroundColor: Colors.primary,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  viewProductText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 80,
    gap: 12,
  },
  emptyText: {
    color: Colors.muted,
    fontWeight: '600',
    fontSize: 15,
  },
});

export default StockScreen;
