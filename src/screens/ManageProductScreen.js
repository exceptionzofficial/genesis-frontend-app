import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Alert, Image, Modal, FlatList } from 'react-native';
import { Text, TextInput, Button, Card, IconButton, Divider, Surface, Switch } from 'react-native-paper';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { 
  Package, Tag, Layers, Database, ArrowLeft, PlusCircle, 
  ImageIcon, Link, Palette, Trash2, Save, X, ChevronDown, Check 
} from 'lucide-react-native';
import { Colors } from '../theme/colors';
import { productApi } from '../services/api';

const CATEGORIES = [
  "Office Chair",
  "Visitor Chair",
  "Dining Tables",
  "Sofa - Wooden",
  "Mattress",
  "Cart - Full Team",
  "Plywood",
  "TV Showcase",
  "Stand",
  "Wardrobes 3, 4 Doors",
  "Dressing Tables",
  "Office Tables",
  "Executive Table",
  "Shoe Racks",
  "Plastic Chairs",
  "Steel",
  "Sofa",
  "Bed",
  "Table",
  "Chair",
  "Recliner",
  "Cabinet",
  "Add Category"
];
const PRESET_COLORS = [
  '#5D4037', '#3E2723', '#8D6E63', '#2C1E1A', 
  '#2E7D32', '#1B5E20', '#C8E6C9', '#43A047',
  '#6A1B9A', '#4A148C', '#E1BEE7', '#8E24AA',
  '#FFFFFF', '#000000', '#D7CCC8', '#808080'
];

const ManageProductScreen = ({ navigation, route }) => {
  const editProduct = route.params?.editProduct;
  
  const [product, setProduct] = useState({ 
    name: editProduct?.name || '', 
    category: editProduct?.category || 'Sofa', 
    basePrice: editProduct?.basePrice?.toString() || '', 
    stockEnabled: editProduct?.stockEnabled !== undefined ? editProduct.stockEnabled : true,
    stock: editProduct?.stock?.toString() || '', 
    alertThreshold: editProduct?.alertThreshold?.toString() || '5',
    description: editProduct?.description || '',
    images: editProduct?.images || []
  });
  
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [colors, setColors] = useState(
    editProduct?.colors?.map(c => ({
      ...c,
      imageSource: c.image?.startsWith('http') ? 'URL' : 'Upload',
      localImage: null
    })) || [{ name: 'Default', hex: '#8B4513', image: '', imageSource: 'URL', localImage: null }]
  );
  const [loading, setLoading] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [activeColorPicker, setActiveColorPicker] = useState(null); 

  React.useEffect(() => {
    // Check if category is custom (not in default list)
    if (editProduct && !CATEGORIES.includes(editProduct.category)) {
      setProduct(prev => ({ ...prev, category: 'Add Category' }));
      setCustomCategory(editProduct.category);
    }
  }, [editProduct]);

  const handleImagePick = async (index, type) => {
    const options = { mediaType: 'photo', quality: 0.8 };
    const result = await launchImageLibrary(options);
    
    if (result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      const newColors = [...colors];
      newColors[index].localImage = { uri: asset.uri, type: asset.type, name: asset.fileName };
      newColors[index].image = asset.fileName;
      setColors(newColors);
    }
  };

  const addColor = () => {
    setColors([...colors, { name: '', hex: '#000000', image: '', imageSource: 'URL', localImage: null }]);
  };

  const updateColor = (index, field, value) => {
    const newColors = [...colors];
    newColors[index][field] = value;
    setColors(newColors);
  };

  const removeColor = (index) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    // Better validation
    if (!product.name.trim()) return Alert.alert("Error", "Product Name is required");
    if (product.basePrice === '' || isNaN(product.basePrice)) return Alert.alert("Error", "Valid Price is required");
    if (!product.category) return Alert.alert("Error", "Category is required");
    if (product.category === 'Add Category' && !customCategory.trim()) return Alert.alert("Error", "Please enter a custom category name");
    
    setLoading(true);
    try {
      const finalCategory = product.category === 'Add Category' ? customCategory.trim() : product.category;
      
      const finalColors = colors.map(c => ({
        name: c.name || 'Variation',
        hex: c.hex,
        image: c.imageSource === 'URL' ? c.image : (c.localImage ? c.localImage.name : '')
      }));

      // Collect local images for upload
      const localImages = colors.filter(c => c.imageSource !== 'URL' && c.localImage).map(c => c.localImage);

      const finalData = {
        name: product.name,
        category: finalCategory,
        description: product.description,
        basePrice: Number(product.basePrice),
        stockEnabled: !!product.stockEnabled,
        stock: product.stockEnabled ? Number(product.stock || 0) : 0,
        alertThreshold: product.stockEnabled ? Number(product.alertThreshold || 5) : 0,
        colors: finalColors,
        images: localImages // These will be appended by api.js FormData
      };

      // Add URL images if any color uses URL source
      const urlImages = colors.filter(c => c.imageSource === 'URL' && c.image).map(c => c.image);
      if (urlImages.length > 0) {
        // Backend handles images: bodyImages merging
        finalData.images = [...(finalData.images || []), ...urlImages];
      }
      
      if (editProduct) {
        await productApi.update(editProduct._id, finalData);
        Alert.alert("Success", "Product updated successfully!");
      } else {
        await productApi.create(finalData);
        Alert.alert("Success", "Product added to the collection!");
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", "Could not save product. Check backend connection.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderColorItem = (color, index) => (
    <Card style={styles.colorCard} key={index}>
      <View style={styles.colorHeader}>
        <View style={styles.colorMainInfo}>
          <TouchableOpacity 
            style={[styles.pickedColorCircle, { backgroundColor: color.hex }]} 
            onPress={() => setActiveColorPicker(index)}
          />
          <TextInput
            placeholder="Color Name (e.g. Teak)"
            value={color.name}
            onChangeText={t => updateColor(index, 'name', t)}
            style={styles.colorNameInput}
            mode="flat"
            underlineColor="transparent"
            activeUnderlineColor="transparent"
          />
        </View>
        <IconButton icon={() => <Trash2 size={20} color={Colors.danger} />} onPress={() => removeColor(index)} />
      </View>

      <View style={styles.variantImageSection}>
        <Text style={styles.smallLabel}>Image Source</Text>
        <View style={styles.sourceTabs}>
          {['URL', 'Upload'].map(source => (
            <TouchableOpacity 
              key={source}
              onPress={() => updateColor(index, 'imageSource', source)}
              style={[styles.sourceTab, color.imageSource === source && styles.sourceTabActive]}
            >
              <Text style={[styles.sourceTabText, color.imageSource === source && styles.sourceTabTextActive]}>{source}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {color.imageSource === 'URL' ? (
          <TextInput
            placeholder="Image URL https://..."
            value={color.image}
            onChangeText={t => updateColor(index, 'image', t)}
            style={styles.variantInput}
            mode="flat"
            underlineColor="transparent"
            activeUnderlineColor="transparent"
          />
        ) : (
          <TouchableOpacity 
            style={styles.smallUploadBox}
            onPress={() => handleImagePick(index, 'upload')}
          >
            {color.localImage ? (
              <Image source={{ uri: color.localImage.uri }} style={styles.previewImg} />
            ) : (
              <Text style={styles.smallUploadText}>Upload Image</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Surface style={styles.appBar} elevation={0}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>{editProduct ? 'Edit Product' : 'Add New Product'}</Text>
        <View style={{ width: 44 }} />
      </Surface>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>BASIC INFORMATION</Text>
        <Card style={styles.formCard}>
          <TextInput
            label="Product Title"
            value={product.name}
            onChangeText={t => setProduct({ ...product, name: t })}
            style={styles.paperInput}
            mode="outlined"
            outlineColor={Colors.border}
            activeOutlineColor={Colors.primary}
            outlineStyle={{ borderRadius: 16 }}
          />

          <TouchableOpacity style={styles.dropdown} onPress={() => setShowCatPicker(true)}>
            <Text style={[styles.dropdownText, !product.category && { color: Colors.muted }]}>
              {product.category || 'Select Category'}
            </Text>
            <ChevronDown size={20} color={Colors.secondary} />
          </TouchableOpacity>

          {product.category === 'Add Category' && (
            <TextInput
              label="Enter New Category"
              value={customCategory}
              onChangeText={setCustomCategory}
              style={[styles.paperInput, { marginTop: -8 }]}
              mode="outlined"
              outlineColor={Colors.primary}
              activeOutlineColor={Colors.primary}
              outlineStyle={{ borderRadius: 16 }}
              placeholder="e.g. Wardrobe"
            />
          )}

          <TextInput
            label="Description"
            value={product.description}
            onChangeText={t => setProduct({ ...product, description: t })}
            multiline
            numberOfLines={3}
            style={[styles.paperInput, { height: 100 }]}
            mode="outlined"
            outlineColor={Colors.border}
            activeOutlineColor={Colors.primary}
            outlineStyle={{ borderRadius: 16 }}
          />
        </Card>

        <Text style={styles.sectionTitle}>INVENTORY DETAILS</Text>
        <Card style={styles.formCard}>
          <View style={styles.stockToggleRow}>
            <View>
              <Text style={styles.stockToggleTitle}>Enable Stock Tracking</Text>
              <Text style={styles.stockToggleSub}>Manage inventory levels for this product</Text>
            </View>
            <Switch 
              value={product.stockEnabled} 
              onValueChange={v => setProduct({ ...product, stockEnabled: v })} 
              color={Colors.primary}
            />
          </View>

          {product.stockEnabled && (
            <>
              <Divider style={{ marginVertical: 15 }} />
              <View style={styles.row}>
                <TextInput
                  label="Base Price (₹)"
                  value={product.basePrice}
                  onChangeText={t => setProduct({ ...product, basePrice: t })}
                  keyboardType="numeric"
                  style={[styles.paperInput, { flex: 1, marginRight: 8 }]}
                  mode="outlined"
                  outlineColor={Colors.border}
                  activeOutlineColor={Colors.primary}
                  outlineStyle={{ borderRadius: 16 }}
                />
                <TextInput
                  label="Base Stock"
                  value={product.stock}
                  onChangeText={t => setProduct({ ...product, stock: t })}
                  keyboardType="numeric"
                  style={[styles.paperInput, { flex: 1 }]}
                  mode="outlined"
                  outlineColor={Colors.border}
                  activeOutlineColor={Colors.primary}
                  outlineStyle={{ borderRadius: 16 }}
                />
              </View>
              <TextInput
                label="Stock Alert Threshold"
                value={product.alertThreshold}
                onChangeText={t => setProduct({ ...product, alertThreshold: t })}
                keyboardType="numeric"
                style={styles.paperInput}
                mode="outlined"
                outlineColor={Colors.border}
                activeOutlineColor={Colors.primary}
                outlineStyle={{ borderRadius: 16 }}
                helperText="Notify when stock drops below this value"
              />
            </>
          )}

          {!product.stockEnabled && (
            <TextInput
              label="Standard Price (₹)"
              value={product.basePrice}
              onChangeText={t => setProduct({ ...product, basePrice: t })}
              keyboardType="numeric"
              style={[styles.paperInput, { marginTop: 15 }]}
              mode="outlined"
              outlineColor={Colors.border}
              activeOutlineColor={Colors.primary}
              outlineStyle={{ borderRadius: 16 }}
            />
          )}
        </Card>

        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>COLOR VARIANTS</Text>
          <TouchableOpacity onPress={addColor} style={styles.addVarBtn}>
            <PlusCircle size={16} color={Colors.primary} />
            <Text style={styles.addVarText}>Add Variant</Text>
          </TouchableOpacity>
        </View>

        {colors.map((color, index) => renderColorItem(color, index))}

        <View style={styles.actions}>
          <Button 
            mode="contained" 
            onPress={handleSubmit} 
            loading={loading}
            style={styles.saveBtn}
            contentStyle={styles.saveBtnContent}
            labelStyle={styles.saveBtnLabel}
          >
            {editProduct ? 'SAVE CHANGES' : 'PUBLISH PRODUCT'}
          </Button>
          <TouchableOpacity style={styles.cancelLink} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>Discard Draft</Text>
          </TouchableOpacity>
        </View>
        
        <View style={{ height: 60 }} />
      </ScrollView>

      {/* Category Selection Modal */}
      <Modal visible={showCatPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCatPicker(false)} style={styles.closeBtn}>
                <X size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={CATEGORIES}
              keyExtractor={(item, index) => `cat-${index}`}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.catItem} 
                  onPress={() => {
                    setProduct({ ...product, category: item });
                    setShowCatPicker(false);
                  }}
                  activeOpacity={0.6}
                >
                  <Text style={[styles.catText, product.category === item && styles.catTextActive]}>{item}</Text>
                  {product.category === item && <Check size={20} color={Colors.primary} />}
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>

      {/* Color Picker Modal */}
      <Modal visible={activeColorPicker !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.colorModalContent}>
            <Text style={styles.modalTitle}>Choose Color</Text>
            <View style={styles.colorGrid}>
              {PRESET_COLORS.map(c => (
                <TouchableOpacity 
                  key={c} 
                  style={[styles.colorOption, { backgroundColor: c }, colors[activeColorPicker]?.hex === c && styles.colorOptionActive]} 
                  onPress={() => {
                    updateColor(activeColorPicker, 'hex', c);
                    setActiveColorPicker(null);
                  }}
                />
              ))}
            </View>
            <Divider style={{ marginVertical: 20 }} />
            <TextInput
              label="Custom Hex"
              value={colors[activeColorPicker]?.hex}
              onChangeText={t => updateColor(activeColorPicker, 'hex', t)}
              placeholder="#FFFFFF"
              mode="outlined"
              style={{ marginBottom: 20 }}
            />
            <Button mode="contained" onPress={() => setActiveColorPicker(null)}>Done</Button>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 45, paddingBottom: 15, backgroundColor: '#fff' },
  backBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  appBarTitle: { fontSize: 20, fontWeight: '900', color: Colors.text, letterSpacing: -0.5 },
  content: { padding: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '900', color: Colors.muted, marginBottom: 12, letterSpacing: 1.5, marginTop: 10 },
  formCard: { padding: 16, borderRadius: 24, backgroundColor: '#fff', marginBottom: 24, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 15 },
  paperInput: { backgroundColor: '#fff', marginBottom: 16 },
  dropdown: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 16, backgroundColor: Colors.background },
  dropdownText: { fontWeight: '700', color: Colors.text, fontSize: 16 },
  row: { flexDirection: 'row' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  addVarBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary + '10', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  addVarText: { color: Colors.primary, fontWeight: '800', fontSize: 12 },
  colorCard: { padding: 14, borderRadius: 20, backgroundColor: '#fff', marginBottom: 16, borderLeftWidth: 6, borderLeftColor: Colors.primary },
  colorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  colorMainInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  pickedColorCircle: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#fff', elevation: 3 },
  colorNameInput: { flex: 1, backgroundColor: Colors.background, borderRadius: 12, height: 44, paddingHorizontal: 12 },
  variantImageSection: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: Colors.border + '50' },
  smallLabel: { fontSize: 11, fontWeight: '800', color: Colors.muted, marginBottom: 8 },
  sourceTabs: { flexDirection: 'row', backgroundColor: Colors.background, padding: 4, borderRadius: 12, marginBottom: 12 },
  sourceTab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  sourceTabActive: { backgroundColor: '#fff', elevation: 2 },
  sourceTabText: { fontSize: 12, fontWeight: '800', color: Colors.secondary },
  sourceTabTextActive: { color: Colors.primary },
  variantInput: { backgroundColor: Colors.background, borderRadius: 12, height: 44, paddingHorizontal: 12 },
  smallUploadBox: { height: 60, borderRadius: 12, backgroundColor: Colors.background, borderStyle: 'dashed', borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  smallUploadText: { fontSize: 12, fontWeight: '700', color: Colors.muted },
  previewImg: { width: '100%', height: '100%' },
  actions: { marginTop: 20, alignItems: 'center' },
  saveBtn: { width: '100%', borderRadius: 16, backgroundColor: Colors.primary },
  saveBtnContent: { paddingVertical: 12 },
  saveBtnLabel: { fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  cancelLink: { marginTop: 16, padding: 8 },
  cancelText: { color: Colors.danger, fontWeight: '800' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 20, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  closeBtn: { padding: 4 },
  modalTitle: { fontSize: 18, fontWeight: '900', color: Colors.text },
  catItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: Colors.border + '50' },
  catText: { fontSize: 16, fontWeight: '700', color: Colors.secondary },
  catTextActive: { color: Colors.primary, fontWeight: '900' },
  colorModalContent: { backgroundColor: '#fff', borderRadius: 32, padding: 24, margin: 20 },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  colorOption: { width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: '#eee' },
  colorOptionActive: { borderColor: Colors.primary, transform: [{ scale: 1.1 }] },
  stockToggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stockToggleTitle: { fontSize: 16, fontWeight: '800', color: Colors.text },
  stockToggleSub: { fontSize: 12, color: Colors.muted, marginTop: 2 },
});

export default ManageProductScreen;
