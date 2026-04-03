import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl, TextInput as RNTextInput, Linking, Alert } from 'react-native';
import { Text, Card, Badge, Searchbar, Surface, IconButton } from 'react-native-paper';
import { ShoppingCart, Calendar, MapPin, Search, Filter, Plus, ChevronRight, Download } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import api, { orderApi } from '../services/api';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import ReactNativeBlobUtil from 'react-native-blob-util';

const OrderScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Active'); // 'Active' or 'History'
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { cart } = useCart();
  
  const handleDownload = async (orderId) => {
    try {
      const url = `${api.defaults.baseURL}/orders/${orderId}/invoice`;
      const { dirs } = ReactNativeBlobUtil.fs;
      const filePath = `${dirs.DownloadDir}/invoice_${orderId}.pdf`;

      await ReactNativeBlobUtil.config({
        fileCache: true,
        path: filePath,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          title: `Invoice_${orderId}.pdf`,
          description: 'Downloading invoice...',
          mime: 'application/pdf',
          path: filePath,
        },
      }).fetch('GET', url, {
        'ngrok-skip-browser-warning': 'true',
      });

      Alert.alert('Success', 'Invoice downloaded! Check your Downloads folder.');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to download invoice.');
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await orderApi.getAll();
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const filtered = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(search.toLowerCase()) || 
                         o.phone.includes(search) || 
                         o._id.includes(search);
    
    if (activeTab === 'Active') {
      return matchesSearch && (o.orderStatus === 'pending' || o.orderStatus === 'confirmed');
    } else {
      return matchesSearch && (o.orderStatus === 'delivered' || o.orderStatus === 'cancelled');
    }
  });

  const renderOrder = ({ item }) => (
    <TouchableOpacity 
      activeOpacity={0.7} 
      style={styles.orderCard} 
      onPress={() => navigation.navigate('OrderDetail', { orderId: item._id })}
    >
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardCustName}>{item.customerName}</Text>
          <Text style={styles.cardPhone}>{item.phone}</Text>
        </View>
        <ChevronRight size={18} color={Colors.muted} />
      </View>

      <View style={styles.cardStatusRow}>
        <View style={[styles.statusBadge, { backgroundColor: item.orderStatus === 'pending' ? '#FEF3C7' : '#E0E7FF' }]}>
          <Text style={[styles.statusTagText, { color: item.orderStatus === 'pending' ? '#D97706' : '#4338CA' }]}>
            {item.orderStatus}
          </Text>
        </View>
        {item.remainingBalance > 0 && (
          <Text style={styles.dueText}>₹{item.remainingBalance.toLocaleString()} due</Text>
        )}
        <Text style={styles.cardTotal}>₹{item.totalAmount.toLocaleString()}</Text>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.cardMeta}>{item.items.length} items • {new Date(item.createdAt).toLocaleDateString()}</Text>
        <TouchableOpacity 
          style={styles.cardDownloadBtn} 
          onPress={() => handleDownload(item._id)}
        >
          <Download size={16} color="#1A3324" />
          <Text style={styles.cardDownloadText}>Invoice</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header 
        title="Orders"
        rightAction={
          <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('Catalog')}>
            <Plus size={18} color="#fff" />
            <Text style={styles.newBtnText}>New</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.searchSection}>
        <View style={styles.searchBarContainer}>
          <Search size={20} color={Colors.muted} style={styles.searchIcon} />
          <RNTextInput
            placeholder="Search by name, phone, or order ID..."
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            placeholderTextColor={Colors.muted}
          />
          <TouchableOpacity style={styles.filterBtn}>
            <Filter size={18} color={Colors.muted} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'Active' && styles.activeTab]} 
          onPress={() => setActiveTab('Active')}
        >
          <Text style={[styles.tabText, activeTab === 'Active' && styles.activeTabText]}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'History' && styles.activeTab]} 
          onPress={() => setActiveTab('History')}
        >
          <Text style={[styles.tabText, activeTab === 'History' && styles.activeTabText]}>History</Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}><ActivityIndicator color={Colors.primary} /></View>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderOrder}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No {activeTab.toLowerCase()} orders found.</Text>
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
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  screenHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  screenTitle: { fontSize: 28, fontWeight: '900', color: '#1A3324', fontFamily: 'serif' },
  newBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A3324', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, gap: 6 },
  newBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  searchSection: { paddingHorizontal: 20, marginBottom: 20 },
  searchBarContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 18, paddingHorizontal: 16, height: 56, borderWidth: 1, borderColor: '#F0F2F0' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.text },
  filterBtn: { backgroundColor: '#fff', width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  tabsContainer: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 10, gap: 15 },
  tab: { paddingVertical: 8, paddingHorizontal: 4 },
  activeTab: { borderBottomWidth: 3, borderBottomColor: '#1A3324' },
  tabText: { fontSize: 15, fontWeight: '700', color: Colors.muted },
  activeTabText: { color: '#1A3324' },
  listContainer: { padding: 20, paddingBottom: 100 },
  orderCard: { backgroundColor: '#fff', borderRadius: 28, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#F0F2F0', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  cardCustName: { fontSize: 18, fontWeight: '900', color: '#1A3324' },
  cardPhone: { fontSize: 13, color: Colors.muted, fontWeight: '700', marginTop: 2 },
  cardStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  statusTagText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  dueText: { fontSize: 13, fontWeight: '800', color: Colors.danger },
  cardTotal: { marginLeft: 'auto', fontSize: 18, fontWeight: '900', color: '#1A3324' },
  cardMeta: { fontSize: 12, color: Colors.muted, fontWeight: '600' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F0F2F0' },
  cardDownloadBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 5 },
  cardDownloadText: { fontSize: 12, fontWeight: '800', color: '#1A3324' },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: Colors.muted, fontWeight: '600' },
});

export default OrderScreen;
