import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Text, Card, Avatar, IconButton, Button, ActivityIndicator, Badge } from 'react-native-paper';
import { Package, ShoppingCart, IndianRupee, AlertTriangle, TrendingUp, ArrowUpRight, Plus } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { orderApi } from '../services/api';
import { useCart } from '../context/CartContext';
import Header from '../components/Header';
import LinearGradient from 'react-native-linear-gradient';

const DashboardScreen = ({ navigation }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { cart } = useCart();
  const [greeting, setGreeting] = useState('');

  const fetchStats = async () => {
    try {
      const response = await orderApi.getStats();
      setStats(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
    
    fetchStats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading) return <View style={styles.loading}><ActivityIndicator color={Colors.primary} /></View>;

  const statCards = [
    { label: "Products", value: stats?.products || 0, icon: Package, color: Colors.primary, bg: '#F3E5F5' },
    { label: "Orders", value: stats?.totalOrders || 0, icon: ShoppingCart, color: Colors.accent, bg: '#EFEBE9' },
    { label: "Revenue", value: `₹${(stats?.totalRevenue || 0) / 1000}K`, icon: IndianRupee, color: Colors.secondary, bg: '#E8F5E9' },
    { label: "Low Stock", value: stats?.lowStockCount || 0, icon: AlertTriangle, color: Colors.warning, bg: '#FFF9C4' },
  ];

  return (
    <ScrollView 
      style={styles.container} 
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Header 
        variant="large"
        welcome={greeting}
        title="Admin Dashboard" 
        subtitle="Genesis Furniture Management" 
        rightAction={
          <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.cartHeaderBtn}>
            <ShoppingCart size={28} color="#fff" />
            {cart.length > 0 && <Badge size={18} style={styles.cartBadge}>{cart.length}</Badge>}
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        {/* welcomeHero removed - now in Header */}

        <View style={styles.grid}>
          {statCards.map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <View style={[styles.iconBox, { backgroundColor: s.bg }]}>
                  <s.icon size={22} color={s.color} strokeWidth={2.5} />
                </View>
                <View>
                  <Text variant="headlineSmall" style={styles.statValue}>{s.value}</Text>
                  <Text variant="labelSmall" style={styles.statLabel}>{s.label}</Text>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* <TouchableOpacity 
          onPress={() => navigation.navigate('Catalog')} 
          activeOpacity={0.9}
        >
          <LinearGradient 
            colors={[Colors.primary, Colors.primaryDark]} 
            style={styles.primaryAction}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Plus size={20} color="#fff" strokeWidth={3} />
            <Text style={styles.primaryActionText}>CREATE NEW ORDER</Text>
          </LinearGradient>
        </TouchableOpacity> */}
        
        <Button 
          mode="outlined" 
          onPress={() => navigation.navigate('Catalog')} 
          style={styles.secondaryAction}
          icon={() => <Package size={20} color={Colors.primary} />}
          contentStyle={styles.btnContent}
          labelStyle={styles.btnLabel}
        >
          Stock Catalog
        </Button>

        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <TrendingUp size={20} color={Colors.primary} />
              <Text variant="titleMedium" style={styles.sectionTitle}>Recent Orders</Text>
            </View>
            <IconButton 
              icon={() => <ArrowUpRight color={Colors.primary} size={18} />} 
              onPress={() => navigation.navigate('Orders')} 
            />
          </View>
          <Card.Content>
            {stats?.recentOrders?.map((o, i) => (
              <TouchableOpacity 
                key={o._id} 
                onPress={() => console.log('Order Detail')}
                style={[styles.orderItem, i === stats.recentOrders.length - 1 && { borderBottomWidth: 0 }]}
              >
                <View style={styles.orderLeft}>
                  <Text variant="bodyLarge" style={styles.orderCust}>{o.customerName}</Text>
                  <Text variant="labelSmall" style={styles.orderDate}>{new Date(o.createdAt).toLocaleDateString()} • {o.items.length} items</Text>
                </View>
                <View style={styles.orderRight}>
                  <Text variant="titleMedium" style={styles.orderAmount}>₹{o.totalAmount.toLocaleString()}</Text>
                  <View style={[styles.statusTag, { backgroundColor: Colors.accent + '15' }]}>
                    <Text style={[styles.statusText, { color: Colors.accent }]}>{o.orderStatus.toUpperCase()}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            {!stats?.recentOrders?.length && <Text style={styles.emptyText}>No orders recorded yet.</Text>}
          </Card.Content>
        </Card>

        {stats?.pendingPaymentTotal > 0 && (
          <Card style={styles.alertCard}>
            <View style={styles.alertContent}>
              <View>
                <Text style={styles.alertTitle}>PENDING PAYMENTS</Text>
                <Text style={styles.alertAmount}>₹{stats.pendingPaymentTotal.toLocaleString()}</Text>
              </View>
              <View style={styles.alertIcon}>
                <IndianRupee size={24} color={Colors.danger} />
              </View>
            </View>
          </Card>
        )}
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
  statCard: { width: '48%', marginBottom: 16, backgroundColor: Colors.card, borderRadius: 20, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  statContent: { padding: 16 },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  statValue: { fontWeight: '900', color: Colors.text, fontSize: 22 },
  statLabel: { color: Colors.muted, fontWeight: '700', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  quickActions: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  primaryAction: { flex: 1.2, borderRadius: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, elevation: 6, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  primaryActionText: { color: '#fff', fontWeight: '900', fontSize: 13, letterSpacing: 0.5 },
  secondaryAction: { flex: 1, borderRadius: 16, borderColor: Colors.border, borderWidth: 1.5, backgroundColor: '#fff' },
  btnContent: { paddingVertical: 10 },
  btnLabel: { fontWeight: '800', fontSize: 13, color: Colors.text },
  sectionCard: { backgroundColor: Colors.card, borderRadius: 24, padding: 8, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 4 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontWeight: '900', color: Colors.text, fontSize: 17 },
  orderItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: Colors.border + '50', marginHorizontal: 8 },
  orderLeft: { flex: 1 },
  orderCust: { fontWeight: '800', color: Colors.text, fontSize: 15 },
  orderDate: { color: Colors.secondary, fontSize: 12, marginTop: 2 },
  orderRight: { alignItems: 'flex-end' },
  orderAmount: { fontWeight: '900', color: Colors.text, fontSize: 16 },
  statusTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginTop: 4 },
  statusText: { fontWeight: '900', fontSize: 9, letterSpacing: 0.5 },
  emptyText: { textAlign: 'center', padding: 30, color: Colors.muted, fontSize: 14 },
  alertCard: { backgroundColor: '#fef2f2', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#fee2e2' },
  alertContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alertTitle: { color: Colors.danger, fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  alertAmount: { color: Colors.danger, fontWeight: '900', fontSize: 24, marginTop: 4 },
  alertIcon: { backgroundColor: '#fff', padding: 10, borderRadius: 12 },
  cartHeaderBtn: { padding: 8, position: 'relative' },
  cartBadge: { position: 'absolute', top: 4, right: 4, backgroundColor: Colors.warning, color: '#000', fontWeight: '900' },
});

export default DashboardScreen;
