import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Dimensions, RefreshControl } from 'react-native';
import { Text, Surface, IconButton, Divider } from 'react-native-paper';
import { ArrowLeft, TrendingUp, ShoppingBag, PieChart as PieIcon, BarChart3, Calendar } from 'lucide-react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { Colors } from '../theme/colors';
import { orderApi } from '../services/api';

const { width } = Dimensions.get('window');

const AnalyticsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [range, setRange] = useState('month'); // 'day', 'week', 'month', 'year'
  const [data, setData] = useState({ revenueTrends: [], categorySales: [], topProducts: [] });

  const fetchAnalytics = async (selectedRange = range) => {
    try {
      const res = await orderApi.getAnalytics(selectedRange);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAnalytics();
  };

  const handleRangeChange = (newRange) => {
    setLoading(true);
    setRange(newRange);
    fetchAnalytics(newRange);
  };

  const chartConfig = {
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    color: (opacity = 1) => `rgba(106, 27, 154, ${opacity})`, // Purple primary
    labelColor: (opacity = 1) => `rgba(26, 14, 44, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  const renderRevenueChart = () => {
    if (data.revenueTrends.length === 0) return null;

    const labels = data.revenueTrends.map(d => d._id.split('-').slice(2).join('/')); // Show day/month
    const values = data.revenueTrends.map(d => d.revenue);

    return (
      <Surface style={styles.chartCard} elevation={2}>
        <View style={styles.chartHeader}>
          <TrendingUp size={20} color={Colors.primary} />
          <Text style={styles.chartTitle}>Revenue Trend (₹)</Text>
        </View>
        <LineChart
          data={{
            labels: labels.length > 6 ? labels.filter((_, i) => i % Math.ceil(labels.length / 6) === 0) : labels,
            datasets: [{ data: values }]
          }}
          width={width - 64}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </Surface>
    );
  };

  const renderCategoryChart = () => {
    if (data.categorySales.length === 0) return null;

    const pieData = data.categorySales.map((c, i) => ({
      name: c._id || 'Other',
      population: c.units,
      color: [Colors.primary, Colors.secondary, '#E91E63', '#FF9800', '#2196F3'][i % 5],
      legendFontColor: '#7F7F7F',
      legendFontSize: 12
    }));

    return (
      <Surface style={styles.chartCard} elevation={2}>
        <View style={styles.chartHeader}>
          <PieIcon size={20} color={Colors.primary} />
          <Text style={styles.chartTitle}>Category Distribution</Text>
        </View>
        <PieChart
          data={pieData}
          width={width - 64}
          height={180}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
      </Surface>
    );
  };

  const renderTopProducts = () => {
    if (data.topProducts.length === 0) return null;

    return (
      <Surface style={styles.chartCard} elevation={2}>
        <View style={styles.chartHeader}>
          <BarChart3 size={20} color={Colors.primary} />
          <Text style={styles.chartTitle}>Top 5 Products (Units)</Text>
        </View>
        <BarChart
          data={{
            labels: data.topProducts.map(p => p._id.split(' ')[0]), // Shortened name
            datasets: [{ data: data.topProducts.map(p => p.sales) }]
          }}
          width={width - 64}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          verticalLabelRotation={30}
        />
      </Surface>
    );
  };

  const totals = {
    revenue: data.revenueTrends.reduce((sum, d) => sum + d.revenue, 0),
    orders: data.revenueTrends.reduce((sum, d) => sum + d.count, 0),
  };

  return (
    <View style={styles.container}>
      {/* App Bar */}
      <Surface style={styles.appBar} elevation={4}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Business Analytics</Text>
        <View style={{ width: 44 }} />
      </Surface>

      {/* Range Selector */}
      <View style={styles.rangeTabs}>
        {['day', 'week', 'month', 'year'].map(r => (
          <TouchableOpacity 
            key={r} 
            style={[styles.rangeTab, range === r && styles.rangeTabActive]}
            onPress={() => handleRangeChange(r)}
          >
            <Text style={[styles.rangeText, range === r && styles.rangeTextActive]}>
              {r.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={{ marginTop: 12, color: Colors.muted }}>Generating Insights...</Text>
        </View>
      ) : (
        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {/* summary stats */}
          <View style={styles.statsRow}>
            <Surface style={[styles.statBox, { borderLeftColor: Colors.primary }]} elevation={2}>
              <Text style={styles.statLabel}>REVENUE</Text>
              <Text style={styles.statValue}>₹{totals.revenue.toLocaleString()}</Text>
            </Surface>
            <Surface style={[styles.statBox, { borderLeftColor: Colors.secondary }]} elevation={2}>
              <Text style={styles.statLabel}>ORDERS</Text>
              <Text style={styles.statValue}>{totals.orders}</Text>
            </Surface>
          </View>

          {renderRevenueChart()}
          {renderCategoryChart()}
          {renderTopProducts()}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 45, paddingBottom: 15, backgroundColor: Colors.primary },
  backBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  appBarTitle: { fontSize: 20, fontWeight: '900', color: '#fff' },
  rangeTabs: { flexDirection: 'row', backgroundColor: '#fff', padding: 8, margin: 16, borderRadius: 20, elevation: 2 },
  rangeTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  rangeTabActive: { backgroundColor: Colors.primary },
  rangeText: { fontSize: 11, fontWeight: '800', color: Colors.muted },
  rangeTextActive: { color: '#fff' },
  content: { padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statBox: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 20, borderLeftWidth: 5 },
  statLabel: { fontSize: 10, fontWeight: '800', color: Colors.muted, letterSpacing: 1 },
  statValue: { fontSize: 20, fontWeight: '900', color: Colors.text, marginTop: 4 },
  chartCard: { backgroundColor: '#fff', borderRadius: 24, padding: 16, marginBottom: 20 },
  chartHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  chartTitle: { fontSize: 16, fontWeight: '900', color: Colors.text },
  chart: { marginVertical: 8, borderRadius: 16 },
});

export default AnalyticsScreen;
