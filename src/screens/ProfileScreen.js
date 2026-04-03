import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Linking, Image } from 'react-native';
import { Text, Avatar, List, Divider, Button } from 'react-native-paper';
import { User, Settings, Bell, Shield, LogOut, ChevronRight, QrCode, Save, ExternalLink, Image as ImageIcon, BarChart3 } from 'lucide-react-native';
import { Colors } from '../theme/colors';
import Header from '../components/Header';
import QRCode from 'react-native-qrcode-svg';
import api, { settingsApi } from '../services/api';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const [reviewUrl, setReviewUrl] = React.useState('');
  const [storeInfo, setStoreInfo] = React.useState({
    name: 'Genesis Furniture',
    phone: '',
    email: '',
    website: '',
    logo: ''
  });
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [savingStore, setSavingStore] = React.useState(false);

  React.useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const [reviewRes, storeRes] = await Promise.all([
        settingsApi.get('googleReviewUrl'),
        settingsApi.get('store_info')
      ]);

      if (reviewRes.data && reviewRes.data.value) {
        setReviewUrl(reviewRes.data.value);
      }
      if (storeRes.data && storeRes.data.value) {
        setStoreInfo(storeRes.data.value);
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!reviewUrl) {
      Alert.alert("Error", "Please enter a valid URL first.");
      return;
    }
    setSaving(true);
    try {
      await settingsApi.update({ key: "googleReviewUrl", value: reviewUrl });
      Alert.alert("Success", "Google Review URL saved successfully!");
    } catch (err) {
      console.error("Failed to save settings:", err);
      Alert.alert("Error", "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const saveStoreInfo = async () => {
    if (!storeInfo.name) {
      Alert.alert("Error", "Store Name is required.");
      return;
    }
    setSavingStore(true);
    try {
      await settingsApi.update({ key: "store_info", value: storeInfo });
      Alert.alert("Success", "Store details updated! These will appear on all new invoices.");
    } catch (err) {
      console.error("Failed to save store info:", err);
      Alert.alert("Error", "Failed to save store details.");
    } finally {
      setSavingStore(false);
    }
  };

  const handleUploadLogo = async () => {
    const options = {
      mediaType: 'photo',
      includeBase64: false,
    };

    launchImageLibrary(options, async (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert("Error", response.errorMessage);
        return;
      }

      if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];
        const file = {
          uri: asset.uri,
          type: asset.type,
          name: asset.fileName || 'logo.jpg',
        };

        setSavingStore(true);
        try {
          const res = await settingsApi.uploadLogo(file);
          if (res.data && res.data.url) {
            setStoreInfo({ ...storeInfo, logo: res.data.url });
            Alert.alert("Logo Uploaded", "Image uploaded successfully. Don't forget to 'Update Store Info' to save permanently.");
          }
        } catch (err) {
          console.error("Logo upload failed:", err);
          Alert.alert("Upload Failed", "Could not upload the logo image.");
        } finally {
          setSavingStore(false);
        }
      }
    });
  };

  const openReviewLink = () => {
    if (reviewUrl) Linking.openURL(reviewUrl);
  };
  return (
    <View style={styles.container}>
      <Header title="App Settings" subtitle="Google Review Configuration" />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* <View style={styles.header}>
          <View style={styles.avatarBorder}>
            <Avatar.Image 
              size={100} 
              source={{ uri: 'https://ui-avatars.com/api/?name=Admin&background=0ea5e9&color=fff' }} 
              style={styles.avatar}
            />
          </View>
          <Text variant="headlineSmall" style={styles.name}>Admin User</Text>
          <Text variant="labelMedium" style={styles.role}>Genesis Management</Text>
          <Button mode="outlined" style={styles.editBtn} labelStyle={styles.editBtnLabel}>Edit Profile</Button>
        </View> */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>INVOICE & SHOP DETAILS</Text>
          <Card style={styles.qrCard}>
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Store Name</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.qrInput}
                  placeholder="Genesis Furniture"
                  value={storeInfo.name}
                  onChangeText={v => setStoreInfo({...storeInfo, name: v})}
                />
              </View>

              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.qrInput}
                  placeholder="+91 98765 43210"
                  value={storeInfo.phone}
                  onChangeText={v => setStoreInfo({...storeInfo, phone: v})}
                  keyboardType="phone-pad"
                />
              </View>

              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.qrInput}
                  placeholder="hello@shop.com"
                  value={storeInfo.email}
                  onChangeText={v => setStoreInfo({...storeInfo, email: v})}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              <Text style={styles.inputLabel}>Website</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.qrInput}
                  placeholder="www.genesis.com"
                  value={storeInfo.website}
                  onChangeText={v => setStoreInfo({...storeInfo, website: v})}
                  autoCapitalize="none"
                />
              </View>

              <Text style={styles.inputLabel}>Logo URL (or Upload)</Text>
              <View style={styles.actionRow}>
                {storeInfo.logo ? (
                  <Image 
                    source={{ uri: storeInfo.logo }} 
                    style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: '#F3F4F6' }} 
                  />
                ) : null}
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <TextInput
                    style={styles.qrInput}
                    placeholder="https://..."
                    value={storeInfo.logo}
                    onChangeText={v => setStoreInfo({...storeInfo, logo: v})}
                    autoCapitalize="none"
                  />
                </View>
                <TouchableOpacity style={styles.linkBtn} onPress={handleUploadLogo}>
                  <ImageIcon size={20} color={Colors.primary} />
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity 
                style={[styles.saveBtn, { marginTop: 10 }, savingStore && { opacity: 0.7 }]} 
                onPress={saveStoreInfo}
                disabled={savingStore}
              >
                {savingStore ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Save size={18} color="#fff" />
                    <Text style={styles.saveBtnText}>Update Store Info</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BUSINESS INSIGHTS</Text>
          <Card style={styles.menuCard}>
            <MenuItem 
              icon={BarChart3} 
              label="Advanced Analytics" 
              onPress={() => navigation.navigate('Analytics')}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GOOGLE REVIEW QR CODE</Text>
          <Card style={styles.qrCard}>
            <View style={styles.qrHeader}>
              <View style={styles.qrIconBadge}>
                <QrCode size={20} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.qrTitle}>Google Review QR Code</Text>
                <Text style={styles.qrSubtitle}>This QR code appears on every invoice for customer reviews.</Text>
              </View>
            </View>

            <View style={styles.qrPreviewArea}>
              <View style={styles.qrContainer}>
                {reviewUrl ? (
                  <QRCode
                    value={reviewUrl}
                    size={140}
                    color="#1A3324"
                    backgroundColor="white"
                  />
                ) : (
                  <View style={styles.qrPlaceholder}>
                    <QrCode size={40} color={Colors.muted} strokeWidth={1} />
                    <Text style={styles.qrPlaceholderText}>Enter URL to generate QR</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.inputSection}>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.qrInput}
                  placeholder="https://g.page/r/YOUR_LINK/review"
                  value={reviewUrl}
                  onChangeText={setReviewUrl}
                  autoCapitalize="none"
                />
              </View>
              
              <View style={styles.actionRow}>
                <TouchableOpacity 
                  style={[styles.saveBtn, saving && { opacity: 0.7 }]} 
                  onPress={saveSettings}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Save size={18} color="#fff" />
                      <Text style={styles.saveBtnText}>Save QR URL</Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.linkBtn} onPress={openReviewLink}>
                  <ExternalLink size={20} color={Colors.muted} />
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        </View>

        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>GENERAL SETTINGS</Text>
          <Card style={styles.menuCard}>
            <MenuItem icon={User} label="Account Information" />
            <MenuItem icon={Bell} label="Notifications" />
            <MenuItem icon={Settings} label="App Preferences" />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SECURITY</Text>
          <Card style={styles.menuCard}>
            <MenuItem icon={Shield} label="Privacy & Security" />
            <MenuItem icon={LogOut} label="Sign Out" color={Colors.danger} hideChevron />
          </Card>
        </View> */}

        {/* <View style={styles.footer}>
          <Text style={styles.version}>Version 1.0.0 Alpha</Text>
          <Text style={styles.copyright}>© 2026 Genesis Furniture</Text>
        </View> */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const MenuItem = ({ icon: Icon, label, color, hideChevron, onPress }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuLeft}>
      <View style={[styles.iconContainer, { backgroundColor: (color || Colors.primary) + '10' }]}>
        <Icon size={20} color={color || Colors.primary} strokeWidth={2.5} />
      </View>
      <Text style={[styles.menuLabel, color && { color }]}>{label}</Text>
    </View>
    {!hideChevron && <ChevronRight size={18} color={Colors.muted} />}
  </TouchableOpacity>
);

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { alignItems: 'center', paddingVertical: 32, backgroundColor: Colors.card, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 15 },
  avatarBorder: { padding: 4, borderRadius: 100, borderWidth: 2, borderColor: Colors.primary + '30', marginBottom: 16 },
  avatar: { backgroundColor: Colors.background },
  name: { fontWeight: '900', color: Colors.text, marginBottom: 4 },
  role: { color: Colors.primary, fontWeight: '800', letterSpacing: 1.2, fontSize: 11, textTransform: 'uppercase' },
  editBtn: { marginTop: 20, borderRadius: 12, borderColor: Colors.border, borderWidth: 1.5 },
  editBtnLabel: { fontWeight: '800', color: Colors.text, fontSize: 13 },
  section: { paddingHorizontal: 20, marginTop: 32 },
  sectionTitle: { color: Colors.muted, fontWeight: '900', fontSize: 11, letterSpacing: 1.5, marginLeft: 12, marginBottom: 12 },
  card: { backgroundColor: Colors.card, borderRadius: 24, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18, borderBottomWidth: 1, borderBottomColor: Colors.border + '50' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconContainer: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { fontWeight: '800', color: Colors.text, fontSize: 15 },
  qrCard: { backgroundColor: Colors.card, borderRadius: 24, padding: 20 },
  qrHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  qrIconBadge: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center' },
  qrTitle: { fontSize: 16, fontWeight: '900', color: Colors.text },
  qrSubtitle: { fontSize: 12, color: Colors.muted, marginTop: 2, fontWeight: '500' },
  qrPreviewArea: { alignItems: 'center', marginBottom: 24 },
  qrContainer: { padding: 16, backgroundColor: '#fff', borderRadius: 24, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 },
  qrPlaceholder: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', gap: 8 },
  qrPlaceholderText: { fontSize: 10, color: Colors.muted, fontWeight: '600', textAlign: 'center' },
  inputSection: { gap: 12 },
  inputContainer: { backgroundColor: '#F3F4F6', borderRadius: 12, paddingHorizontal: 16, height: 48, justifyContent: 'center' },
  qrInput: { fontSize: 14, color: Colors.text, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 10 },
  saveBtn: { flex: 1, height: 48, backgroundColor: Colors.primary, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  inputLabel: { fontSize: 11, fontWeight: '900', color: Colors.muted, letterSpacing: 1, marginTop: 8, marginBottom: 4 },
  linkBtn: { width: 48, height: 48, backgroundColor: '#F3F4F6', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  footer: { alignItems: 'center', marginTop: 40, paddingBottom: 20 },
  version: { color: Colors.muted, fontSize: 12, fontWeight: '600' },
  copyright: { color: Colors.muted, fontSize: 10, marginTop: 4, fontWeight: '500' },
});

export default ProfileScreen;
