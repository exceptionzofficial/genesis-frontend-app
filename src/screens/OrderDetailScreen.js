import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, TextInput, Linking, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Card, Button, IconButton, Divider, Surface } from 'react-native-paper';
import { ArrowLeft, User, Phone, MapPin, Calendar, CreditCard, ChevronRight, Package, Clock, CheckCircle, Truck, XCircle, Download, Share2, Save } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import api, { orderApi } from '../services/api';
import Header from '../components/Header';
import ReactNativeBlobUtil from 'react-native-blob-util';

const OrderDetailScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isRecordingPayment, setIsRecordingPayment] = useState(false);
  const [payAmount, setPayAmount] = useState('0');

  const fetchOrder = async () => {
    try {
      const res = await orderApi.getById(orderId);
      setOrder(res.data);
      setPayAmount('0');
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to load order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const updateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await orderApi.update(orderId, { orderStatus: newStatus });
      fetchOrder();
    } catch (err) {
      Alert.alert("Error", "Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  const recordPayment = async () => {
    if (!payAmount || Number(payAmount) <= 0) return;
    setUpdating(true);
    try {
      const newAdvance = (order.advancePaid || 0) + Number(payAmount);
      const newRemaining = order.totalAmount - (order.discount || 0) - newAdvance;
      const paymentStatus = newRemaining <= 0 ? 'completed' : 'partial';

      await orderApi.update(orderId, { 
        advancePaid: newAdvance,
        remainingBalance: Math.max(0, newRemaining),
        paymentStatus 
      });
      setIsRecordingPayment(false);
      fetchOrder();
    } catch (err) {
      Alert.alert("Error", "Failed to record payment");
    } finally {
      setUpdating(false);
    }
  };

  const handleDownload = async () => {
    try {
      setUpdating(true);
      const url = `${api.defaults.baseURL}/orders/${orderId}/invoice`;
      const { dirs } = ReactNativeBlobUtil.fs;
      const filePath = `${dirs.DownloadDir}/invoice_${orderId}.pdf`;

      const res = await ReactNativeBlobUtil.config({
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

      Alert.alert('Success', 'Invoice downloaded successfully! Check your Downloads folder.');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to download invoice.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator color={Colors.primary} size="large" /></View>;
  }

  if (!order) return null;

  const getStatusIcon = (s) => {
    switch (s) {
      case 'pending': return <Clock size={20} color="#D97706" />;
      case 'confirmed': return <CheckCircle size={20} color="#059669" />;
      case 'delivered': return <Truck size={20} color="#2563EB" />;
      case 'cancelled': return <XCircle size={20} color="#DC2626" />;
      default: return null;
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Customer Info Card */}
        <Card style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.custName}>{order.customerName}</Text>
              <Text style={styles.custPhone}>{order.phone}</Text>
              <Text style={styles.custAddress}>{order.address || 'Chennai, Tamil Nadu'}</Text>
              <View style={styles.idRow}>
                <Text style={styles.orderIdLabel}>Order ID: </Text>
                <Text style={styles.orderIdValue}>{order._id}</Text>
              </View>
              <Text style={styles.dateText}>Created: {new Date(order.createdAt).toLocaleDateString()}</Text>
            </View>
            <View style={[styles.statusTag, { backgroundColor: '#FEF3C7' }]}>
              <Text style={[styles.statusTagText, { color: '#D97706' }]}>{order.orderStatus}</Text>
            </View>
          </View>
        </Card>

        {/* Update Status */}
        <View style={styles.statusGridCard}>
          <Text style={styles.sectionTitle}>Update Status</Text>
          <View style={styles.statusGrid}>
            {[
              { id: 'pending', label: 'Pending', icon: <Clock size={16} color={order.orderStatus === 'pending' ? '#D97706' : Colors.muted} /> },
              { id: 'confirmed', label: 'Confirmed', icon: <CheckCircle size={16} color={order.orderStatus === 'confirmed' ? '#059669' : Colors.muted} /> },
              { id: 'delivered', label: 'Delivered', icon: <Truck size={16} color={order.orderStatus === 'delivered' ? '#2563EB' : Colors.muted} /> },
              { id: 'cancelled', label: 'Cancelled', icon: <XCircle size={16} color={order.orderStatus === 'cancelled' ? '#DC2626' : Colors.muted} /> }
            ].map(s => (
              <TouchableOpacity 
                key={s.id}
                style={[
                  styles.statusBtn, 
                  order.orderStatus === s.id && { borderColor: '#D97706', borderWidth: 2, backgroundColor: '#FFFBEB' }
                ]}
                onPress={() => updateStatus(s.id)}
                disabled={updating}
              >
                {s.icon}
                <Text style={[styles.statusBtnText, order.orderStatus === s.id && { color: '#D97706' }]}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Items */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Items</Text>
          {order.items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.productName || item.name}</Text>
                <Text style={styles.itemMeta}>{item.colorName || 'Default'} × {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>₹{(item.unitPrice || item.price || 0).toLocaleString()}</Text>
            </View>
          ))}
        </Card>

        {/* Payment Summary */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Payment Summary</Text>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Total</Text>
            <Text style={styles.sumValue}>₹{order.totalAmount.toLocaleString()}</Text>
          </View>
          {order.discount > 0 && (
            <View style={styles.sumRow}>
              <Text style={styles.sumLabel}>Discount</Text>
              <Text style={[styles.sumValue, { color: Colors.danger }]}>- ₹{order.discount.toLocaleString()}</Text>
            </View>
          )}
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Paid</Text>
            <Text style={[styles.sumValue, { color: '#059669' }]}>₹{order.advancePaid.toLocaleString()}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Balance</Text>
            <Text style={[styles.sumValue, { color: Colors.danger }]}>₹{order.remainingBalance.toLocaleString()}</Text>
          </View>
          
          <Divider style={{ marginVertical: 15 }} />
          
          <View style={styles.paymentStatusRow}>
             <Text style={styles.sumLabel}>Status</Text>
             <View style={[styles.miniStatus, { backgroundColor: '#FEF3C7' }]}>
               <Text style={[styles.miniStatusText, { color: '#D97706' }]}>{order.paymentStatus}</Text>
             </View>
          </View>

          {isRecordingPayment ? (
            <View style={styles.recordActionArea}>
              <TextInput
                style={styles.payInput}
                value={payAmount}
                onChangeText={setPayAmount}
                keyboardType="numeric"
                autoFocus
              />
              <View style={styles.recordBtns}>
                <TouchableOpacity style={styles.saveBtn} onPress={recordPayment}>
                  <Text style={styles.saveBtnText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsRecordingPayment(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.recordBtn} onPress={() => setIsRecordingPayment(true)}>
              <Text style={styles.recordBtnText}>Record Payment</Text>
            </TouchableOpacity>
          )}
        </Card>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.downloadBtn} onPress={handleDownload}>
            <Download size={20} color="#fff" />
            <Text style={styles.actionBtnText}>Download</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn}>
            <Share2 size={20} color="#fff" />
            <Text style={styles.actionBtnText}>Share</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '900', color: Colors.text },
  scrollContent: { padding: 16, paddingBottom: 40 },
  sectionCard: { padding: 18, borderRadius: 24, backgroundColor: '#fff', marginBottom: 16, elevation: 1 },
  custName: { fontSize: 22, fontWeight: '900', color: '#1A3324' },
  custPhone: { fontSize: 15, color: Colors.muted, fontWeight: '700', marginTop: 4 },
  custAddress: { fontSize: 13, color: Colors.muted, fontWeight: '600', marginTop: 4 },
  idRow: { flexDirection: 'row', marginTop: 12 },
  orderIdLabel: { fontSize: 12, color: Colors.secondary, fontWeight: '600' },
  orderIdValue: { fontSize: 12, color: Colors.secondary, fontWeight: '700' },
  dateText: { fontSize: 12, color: Colors.muted, marginTop: 4, fontWeight: '600' },
  statusTag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, height: 26 },
  statusTagText: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  statusGridCard: { backgroundColor: '#fff', padding: 18, borderRadius: 24, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#1A3324', marginBottom: 15 },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statusBtn: { width: '48%', flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, backgroundColor: '#F3F4F6', gap: 10, borderWidth: 1, borderColor: 'transparent' },
  statusBtnText: { fontSize: 13, fontWeight: '700', color: Colors.secondary },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  itemName: { fontSize: 16, fontWeight: '800', color: Colors.text },
  itemMeta: { fontSize: 13, color: Colors.muted, marginTop: 2, fontWeight: '700' },
  itemPrice: { fontSize: 16, fontWeight: '900', color: Colors.text },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  sumLabel: { fontSize: 15, fontWeight: '600', color: Colors.muted },
  sumValue: { fontSize: 16, fontWeight: '900', color: Colors.text },
  paymentStatusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  miniStatus: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  miniStatusText: { fontSize: 10, fontWeight: '900' },
  recordBtn: { backgroundColor: '#1A3324', height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 5 },
  recordBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  recordActionArea: { marginTop: 10 },
  payInput: { backgroundColor: '#F3F4F6', height: 50, borderRadius: 14, paddingHorizontal: 15, fontSize: 18, fontWeight: '900', color: '#1A3324', marginBottom: 10 },
  recordBtns: { flexDirection: 'row', gap: 10 },
  saveBtn: { flex: 1, backgroundColor: '#1A3324', height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '800' },
  cancelBtn: { flex: 1, backgroundColor: '#F3F4F6', height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { color: Colors.text, fontWeight: '800' },
  bottomActions: { flexDirection: 'row', gap: 12, marginTop: 10, paddingHorizontal: 4 },
  downloadBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1A3324', height: 56, borderRadius: 16, gap: 10 },
  shareBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#D97706', height: 56, borderRadius: 16, gap: 10 },
  actionBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});

export default OrderDetailScreen;
