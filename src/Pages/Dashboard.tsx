import React, { useState, useEffect } from 'react'
import {
  Layout,
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Typography,
  Divider,
  Tag,
  Progress,
  message,
  Spin,
  Dropdown,
  Avatar,
  Select,
  Badge
} from 'antd'
import {
  PlusOutlined,
  MedicineBoxOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  UserOutlined,
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  LogoutOutlined,
  DownOutlined,
  ShopOutlined,
  RobotOutlined,
  DatabaseOutlined
} from '@ant-design/icons'
import { apiService, Product, Supplier, StockUpdateItem } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [form] = Form.useForm()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [isSupplierModalVisible, setIsSupplierModalVisible] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loadingSuppliers, setLoadingSuppliers] = useState(false)
  const [submittingSupplier, setSubmittingSupplier] = useState(false)
  const [supplierForm] = Form.useForm()
  const [stockUpdates, setStockUpdates] = useState<StockUpdateItem[]>([])
  const [availableSuppliers, setAvailableSuppliers] = useState<Supplier[]>([])
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null)
  const [stockQuantity, setStockQuantity] = useState<number>(0)
  const [topsisWeights] = useState({
    cost: 0.5,
    lead_time: 0.3,
    quality: 0.2
  })

  // Load products on component mount
  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const response = await apiService.getProducts()
      if (response.success && response.data) {
        setProducts(response.data)
      }
    } catch (error) {
      message.error('Ürünler yüklenirken hata oluştu')
      console.error('Error loading products:', error)
    } finally {
      setLoading(false)
    }
  }

  const getProductStatus = (product: Product): 'active' | 'low-stock' | 'expired' => {
    const miktar = Number(product.miktar)
    if (miktar === 0) return 'expired'
    if (miktar < 50) return 'low-stock'
    return 'active'
  }

  const columns = [
    {
      title: 'Ürün Adı',
      dataIndex: 'ad',
      key: 'ad',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Miktar',
      dataIndex: 'miktar',
      key: 'miktar',
      render: (miktar: number | string, record: Product) => {
        const status = getProductStatus(record)
        return (
          <Space>
            <Text>{miktar}</Text>
            {status === 'low-stock' && (
              <Tag color="orange">Düşük Stok</Tag>
            )}
            {status === 'expired' && (
              <Tag color="red">Tükendi</Tag>
            )}
          </Space>
        )
      }
    },
    {
      title: 'Fiyat',
      dataIndex: 'fiyat',
      key: 'fiyat',
      render: (fiyat: number | string) => `₺${Number(fiyat).toFixed(2)}`
    },
    {
      title: 'Oluşturma Tarihi',
      dataIndex: 'olusturma_tarihi',
      key: 'olusturma_tarihi',
      render: (date: string) => {
        if (!date) return '-'
        return new Date(date).toLocaleDateString('tr-TR')
      }
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (record: Product) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<ShopOutlined />}
            onClick={() => handleManageSuppliers(record)}
          >
            Tedarikçiler
          </Button>
          <Button type="link" size="small" onClick={() => handleEditProduct(record)}>Stok Güncelle</Button>
          <Button type="link" size="small" danger onClick={() => handleDeleteProduct(record.id!)}>Sil</Button>
        </Space>
      )
    }
  ]

  const handleAddProduct = async (values: any) => {
    setSubmitting(true)
    try {
      const response = await apiService.createProduct({
        ad: values.ad,
        miktar: values.miktar,
        fiyat: values.fiyat
      })
      
      if (response.success && response.data) {
        setProducts([response.data, ...products])
        handleCloseModal()
        message.success('Ürün başarıyla eklendi!')
      }
    } catch (error) {
      message.error('Ürün eklenirken hata oluştu')
      console.error('Error adding product:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateProduct = async () => {
    if (!editingProduct?.id) return

    // Validation: must have at least one stock update
    if (stockUpdates.length === 0) {
      message.error('En az bir tedarikçi seçmelisiniz!')
      return
    }

    setSubmitting(true)
    try {
      console.log('Updating product:', editingProduct.id)
      console.log('Available suppliers:', availableSuppliers.map(s => ({ id: s.id, name: s.name })))
      console.log('Stock updates:', stockUpdates)

      // Update stock with supplier information
      const response = await apiService.updateProductStock({
        product_id: editingProduct.id,
        stock_updates: stockUpdates
      })

      if (response.success && response.data) {
        setProducts(products.map(p => p.id === editingProduct.id ? response.data! : p))
        handleCloseModal()
        message.success('Stok başarıyla güncellendi!')
      } else {
        message.error(response.message || 'İşlem başarısız!')
      }
    } catch (error) {
      message.error('Stok güncellenirken hata oluştu')
      console.error('Error updating product:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCloseModal = () => {
    setIsModalVisible(false)
    setIsEditMode(false)
    setEditingProduct(null)
    setStockUpdates([])
    setAvailableSuppliers([])
    setSelectedSupplierId(null)
    setStockQuantity(0)
    form.resetFields()
  }

  const handleAddStockUpdate = (supplierId: number, quantity: number) => {
    if (quantity <= 0) {
      message.warning('Miktar 0\'dan büyük olmalıdır!')
      return
    }

    const supplier = availableSuppliers.find(s => s.id === supplierId)
    if (!supplier) {
      message.error('Bu tedarikçi bu ürün için mevcut değil!')
      return
    }

    const maxAvailable = Number(supplier.miktar) || 0

    if (quantity > maxAvailable) {
      message.error(`Bu tedarikçiden maksimum ${maxAvailable} adet alınabilir!`)
      return
    }

    const existingUpdate = stockUpdates.find(update => update.supplier_id === supplierId)
    const newTotalQuantity = existingUpdate ? existingUpdate.quantity + quantity : quantity

    if (newTotalQuantity > maxAvailable) {
      message.error(`Toplam miktar (${newTotalQuantity}) bu tedarikçinin mevcut stoğunu (${maxAvailable}) aşamaz!`)
      return
    }

    if (existingUpdate) {
      message.info('Bu tedarikçi zaten eklenmiş, miktar güncellendi.')
      setStockUpdates(stockUpdates.map(update =>
        update.supplier_id === supplierId
          ? { ...update, quantity: update.quantity + quantity }
          : update
      ))
    } else {
      setStockUpdates([...stockUpdates, { supplier_id: supplierId, quantity }])
      message.success(`${supplier.name} tedarikçisinden ${quantity} adet eklendi.`)
    }
  }

  const handleRemoveStockUpdate = (supplierId: number) => {
    setStockUpdates(stockUpdates.filter(update => update.supplier_id !== supplierId))
  }

  // Convert quality string to numeric value for TOPSIS
  const qualityToNumeric = (quality: string): number => {
    switch (quality.toLowerCase()) {
      case 'yüksek': return 0.95
      case 'orta': return 0.70
      case 'düşük': return 0.40
      default: return 0.50
    }
  }

  // TOPSIS implementation for supplier ranking
  const calculateTopsisRanking = (suppliers: Supplier[]) => {
    if (suppliers.length === 0) return []

    // Prepare data matrix
    const data = suppliers.map(supplier => ({
      id: supplier.id,
      name: supplier.name,
      cost: Number(supplier.cost),
      lead_time: Number(supplier.lead_time),
      quality: qualityToNumeric(supplier.quality)
    }))

    // Normalize each column
    const normalized = data.map(item => ({
      ...item,
      cost: item.cost,
      lead_time: item.lead_time,
      quality: item.quality
    }))

    // Calculate normalization factors
    const costSum = data.reduce((sum, item) => sum + item.cost * item.cost, 0)
    const leadTimeSum = data.reduce((sum, item) => sum + item.lead_time * item.lead_time, 0)
    const qualitySum = data.reduce((sum, item) => sum + item.quality * item.quality, 0)

    const costNorm = Math.sqrt(costSum)
    const leadTimeNorm = Math.sqrt(leadTimeSum)
    const qualityNorm = Math.sqrt(qualitySum)

    // Apply normalization
    const normalizedData = normalized.map(item => ({
      ...item,
      cost: item.cost / costNorm,
      lead_time: item.lead_time / leadTimeNorm,
      quality: item.quality / qualityNorm
    }))

    // Apply weights
    const weighted = normalizedData.map(item => ({
      ...item,
      cost: item.cost * topsisWeights.cost,
      lead_time: item.lead_time * topsisWeights.lead_time,
      quality: item.quality * topsisWeights.quality
    }))

    // Find ideal best and worst values
    const costValues = weighted.map(item => item.cost)
    const leadTimeValues = weighted.map(item => item.lead_time)
    const qualityValues = weighted.map(item => item.quality)

    // For cost criteria (lower is better): best = min, worst = max
    // For benefit criteria (higher is better): best = max, worst = min
    const idealBest = {
      cost: Math.min(...costValues), // cost: lower is better
      lead_time: Math.min(...leadTimeValues), // lead time: lower is better
      quality: Math.max(...qualityValues) // quality: higher is better
    }

    const idealWorst = {
      cost: Math.max(...costValues), // cost: higher is worse
      lead_time: Math.max(...leadTimeValues), // lead time: higher is worse
      quality: Math.min(...qualityValues) // quality: lower is worse
    }

    // Calculate distances to ideal best and worst
    const distances = weighted.map(item => {
      const dBest = Math.sqrt(
        Math.pow(item.cost - idealBest.cost, 2) +
        Math.pow(item.lead_time - idealBest.lead_time, 2) +
        Math.pow(item.quality - idealBest.quality, 2)
      )

      const dWorst = Math.sqrt(
        Math.pow(item.cost - idealWorst.cost, 2) +
        Math.pow(item.lead_time - idealWorst.lead_time, 2) +
        Math.pow(item.quality - idealWorst.quality, 2)
      )

      const score = dWorst / (dBest + dWorst)

      return {
        ...item,
        score: score,
        dBest,
        dWorst
      }
    })

    // Sort by score (descending) and return
    return distances.sort((a, b) => b.score - a.score)
  }

  const handleEditProduct = async (product: Product) => {
    setEditingProduct(product)
    setIsEditMode(true)
    setIsModalVisible(true)
    setStockUpdates([])
    form.setFieldsValue({
      ad: product.ad,
      miktar: product.miktar,
      fiyat: product.fiyat
    })

    // Load available suppliers for this product
    try {
      const response = await apiService.getSuppliersByProduct(product.id!)
      if (response.success && response.data) {
        setAvailableSuppliers(response.data)
      }
    } catch (error) {
      console.error('Error loading suppliers for product:', error)
    }
  }

  const handleManageSuppliers = async (product: Product) => {
    setSelectedProduct(product)
    setIsSupplierModalVisible(true)
    await loadSuppliers(product.id!)
  }

  const loadSuppliers = async (productId: number) => {
    setLoadingSuppliers(true)
    try {
      const response = await apiService.getSuppliersByProduct(productId)
      if (response.success && response.data) {
        setSuppliers(response.data)
      }
    } catch (error) {
      message.error('Tedarikçiler yüklenirken hata oluştu')
      console.error('Error loading suppliers:', error)
    } finally {
      setLoadingSuppliers(false)
    }
  }

  const handleAddSupplier = async (values: any) => {
    if (!selectedProduct?.id) return
    
    setSubmittingSupplier(true)
    try {
      const response = await apiService.createSupplier({
        name: values.name,
        quality: values.quality,
        lead_time: values.lead_time,
        urun: selectedProduct.id,
        miktar: values.miktar,
        cost: values.cost
      })
      
      if (response.success && response.data) {
        setSuppliers([...suppliers, response.data])
        supplierForm.resetFields()
        message.success('Tedarikçi başarıyla eklendi!')
      }
    } catch (error) {
      message.error('Tedarikçi eklenirken hata oluştu')
      console.error('Error adding supplier:', error)
    } finally {
      setSubmittingSupplier(false)
    }
  }

  const handleDeleteSupplier = async (id: number) => {
    try {
      const response = await apiService.deleteSupplier(id)
      if (response.success) {
        setSuppliers(suppliers.filter(s => s.id !== id))
        message.success('Tedarikçi başarıyla silindi!')
      }
    } catch (error) {
      message.error('Tedarikçi silinirken hata oluştu')
      console.error('Error deleting supplier:', error)
    }
  }

  const handleCloseSupplierModal = () => {
    setIsSupplierModalVisible(false)
    setSelectedProduct(null)
    setSuppliers([])
    supplierForm.resetFields()
  }

  const handleDeleteProduct = async (id: number) => {
    try {
      const response = await apiService.deleteProduct(id)
      if (response.success) {
        setProducts(products.filter(p => p.id !== id))
        message.success('Ürün başarıyla silindi!')
      }
    } catch (error) {
      message.error('Ürün silinirken hata oluştu')
      console.error('Error deleting product:', error)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      message.success('Başarıyla çıkış yapıldı!')
      navigate('/login')
    } catch (error) {
      message.error('Çıkış yapılırken hata oluştu')
      console.error('Logout error:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#52c41a'
      case 'low-stock': return '#faad14'
      case 'expired': return '#ff4d4f'
      default: return '#d9d9d9'
    }
  }

  const totalProducts = products.length
  const activeProducts = products.filter(p => getProductStatus(p) === 'active').length
  const lowStockProducts = products.filter(p => getProductStatus(p) === 'low-stock').length
  const totalValue = products.reduce((sum, p) => sum + (Number(p.fiyat) * Number(p.miktar)), 0)

  const userMenuItems = [
    {
      key: 'profile',
      label: 'Profil',
      icon: <UserOutlined />
    },
    {
      key: 'logout',
      label: 'Çıkış Yap',
      icon: <LogoutOutlined />,
      onClick: handleLogout
    }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#001529', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
          <MedicineBoxOutlined style={{ marginRight: '12px' }} />
          Med-Jit Dashboard
        </div>
        <Dropdown
          menu={{ items: userMenuItems }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Space style={{ color: 'white', cursor: 'pointer' }}>
            <Avatar icon={<UserOutlined />} />
            <span>{user?.email || 'Kullanıcı'}</span>
            <DownOutlined />
          </Space>
        </Dropdown>
      </Header>
      
      <Layout>
        <Sider width={250} style={{ background: '#fff' }}>
          <div style={{ padding: '24px' }}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                block
                onClick={() => setIsModalVisible(true)}
              >
                Yeni Ürün Ekle
              </Button>
              
              <Divider />
              
              <div>
                <Title level={5}>Hızlı Erişim</Title>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Link to="/reports">
                    <Button type="text" icon={<BarChartOutlined />} block>
                      Raporlar
                    </Button>
                  </Link>
                  <Link to="/analytics">
                    <Button type="text" icon={<LineChartOutlined />} block>
                      Analizler
                    </Button>
                  </Link>
                  <Link to="/database">
                    <Button type="text" icon={<DatabaseOutlined />} block>
                      Veritabanı
                    </Button>
                  </Link>
                </Space>
              </div>
            </Space>
          </div>
        </Sider>
        
        <Content style={{ padding: '24px', background: '#f0f2f5' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* İstatistik Kartları */}
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Toplam Ürün"
                    value={totalProducts}
                    prefix={<MedicineBoxOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Aktif Ürün"
                    value={activeProducts}
                    prefix={<ShoppingCartOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Düşük Stok"
                    value={lowStockProducts}
                    prefix={<UserOutlined />}
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Toplam Değer"
                    value={totalValue}
                    prefix={<DollarOutlined />}
                    precision={2}
                    valueStyle={{ color: '#722ed1' }}
                    suffix="₺"
                  />
                </Card>
              </Col>
            </Row>

            {/* Stok Durumu Grafiği */}
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="Stok Durumu" extra={<Button type="link">Detay</Button>}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                      <Text>Aktif Ürünler</Text>
                      <Progress 
                        percent={totalProducts > 0 ? Math.round((activeProducts / totalProducts) * 100) : 0} 
                        strokeColor="#52c41a"
                        style={{ marginLeft: '12px' }}
                      />
                    </div>
                    <div>
                      <Text>Düşük Stok</Text>
                      <Progress 
                        percent={totalProducts > 0 ? Math.round((lowStockProducts / totalProducts) * 100) : 0} 
                        strokeColor="#faad14"
                        style={{ marginLeft: '12px' }}
                      />
                    </div>
                  </Space>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="Son Eklenen Ürünler" extra={<Button type="link">Tümünü Gör</Button>}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {products.slice(0, 3).map(product => {
                      const status = getProductStatus(product)
                      return (
                        <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text>{product.ad}</Text>
                          <Tag color={getStatusColor(status)}>
                            {status === 'active' ? 'Aktif' : 
                             status === 'low-stock' ? 'Düşük Stok' : 'Tükendi'}
                          </Tag>
                        </div>
                      )
                    })}
                  </Space>
                </Card>
              </Col>
            </Row>

            {/* Ürün Tablosu */}
            <Card 
              title="Ürün Listesi" 
              extra={
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
                  Ürün Ekle
                </Button>
              }
            >
              <Spin spinning={loading}>
                <Table
                  columns={columns}
                  dataSource={products}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 800 }}
                />
              </Spin>
            </Card>
          </Space>
        </Content>
      </Layout>

      {/* Ürün Ekleme/Düzenleme Modal */}
      <Modal
        title={isEditMode ? `${editingProduct?.ad} - Stok Güncelle` : "Yeni Ürün Ekle"}
        open={isModalVisible}
        onCancel={handleCloseModal}
        footer={null}
        width={isEditMode ? 800 : 600}
      >
        {isEditMode ? (
          // Edit Mode: Only Stock Updates
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">
                Bu ürüne ait mevcut tedarikçilerden stok ekleyebilirsiniz.
              </Text>
            </div>

            {availableSuppliers.length === 0 ? (
              <Card>
                <Text type="secondary">Bu ürün için henüz tedarikçi eklenmemiş. Önce tedarikçi ekleyin.</Text>
              </Card>
            ) : (
              <Space direction="vertical" style={{ width: '100%' }}>
                {/* TOPSIS Recommendations */}
                <Card
                  title={
                    <Space>
                      <RobotOutlined style={{ color: '#1890ff' }} />
                      <Text strong>Önerilen Tedarikçiler</Text>
                    </Space>
                  }
                  size="small"
                  style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae7ff' }}
                  extra={
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {editingProduct?.ad} için
                    </Text>
                  }
                >
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {calculateTopsisRanking(availableSuppliers).map((ranking, index) => {
                      const supplier = availableSuppliers.find(s => s.id === ranking.id);
                      const scorePercentage = Math.round(ranking.score * 100);

                      return (
                        <Card
                          key={ranking.id}
                          size="small"
                          style={{
                            backgroundColor: index === 0 ? '#f6ffed' : '#fafafa',
                            border: index === 0 ? '2px solid #b7eb8f' : '1px solid #d9d9d9',
                            borderRadius: '8px'
                          }}
                        >
                          <Row justify="space-between" align="middle">
                            <Col>
                              <Space>
                                <Badge count={index + 1} style={{ backgroundColor: index === 0 ? '#52c41a' : '#d9d9d9' }}>
                                  <Text strong style={{ color: index === 0 ? '#52c41a' : 'inherit' }}>
                                    {ranking.name}
                                  </Text>
                                </Badge>
                                <Tag color={supplier?.quality === 'Yüksek' ? 'green' : supplier?.quality === 'Orta' ? 'orange' : 'red'}>
                                  {supplier?.quality}
                                </Tag>
                                <Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                                  {scorePercentage}%
                                </Text>
                              </Space>
                            </Col>
                            <Col>
                              {index === 0 && (
                                <Button
                                  size="small"
                                  type="primary"
                                  style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                                  onClick={() => {
                                    // Validate that supplier exists in available suppliers for this product
                                    const supplierExists = availableSuppliers.some(s => s.id === ranking.id)
                                    if (supplierExists) {
                                      setSelectedSupplierId(ranking.id!)
                                      message.success(`${ranking.name} tedarikçisi seçildi. Aşağıdan miktarı belirleyebilirsiniz.`)
                                    } else {
                                      message.error('Bu tedarikçi bu ürün için mevcut değil.')
                                    }
                                  }}
                                >
                                  Önerilen
                                </Button>
                              )}
                              {index > 0 && (
                                <Button
                                  size="small"
                                  type="default"
                                  onClick={() => {
                                    // Validate that supplier exists in available suppliers for this product
                                    const supplierExists = availableSuppliers.some(s => s.id === ranking.id)
                                    if (supplierExists) {
                                      setSelectedSupplierId(ranking.id!)
                                      message.success(`${ranking.name} tedarikçisi seçildi.`)
                                    } else {
                                      message.error('Bu tedarikçi bu ürün için mevcut değil.')
                                    }
                                  }}
                                >
                                  Seç
                                </Button>
                              )}
                            </Col>
                          </Row>
                        </Card>
                      );
                    })}
                  </Space>
                </Card>

                <Card title="Tedarikçilerden Stok Ekle" size="small">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {/* Supplier and Quantity Selection */}
                    <Row gutter={16}>
                      <Col span={12}>
                        <Select
                          placeholder="Tedarikçi seçin"
                          style={{ width: '100%' }}
                          value={selectedSupplierId}
                          onChange={setSelectedSupplierId}
                        >
                          {availableSuppliers.map(supplier => (
                            <Select.Option key={supplier.id} value={supplier.id}>
                              {supplier.name} - {supplier.quality} Kalite - {supplier.miktar} adet mevcut - ₺{supplier.cost}
                            </Select.Option>
                          ))}
                        </Select>
                      </Col>
                    <Col span={8}>
                      <InputNumber
                        placeholder="Miktar"
                        min={1}
                        max={selectedSupplierId ? Number(availableSuppliers.find(s => s.id === selectedSupplierId)?.miktar) || 1 : undefined}
                        value={stockQuantity}
                        onChange={(value) => setStockQuantity(value || 0)}
                        style={{ width: '100%' }}
                      />
                      {selectedSupplierId && (
                        <div style={{ marginTop: 4 }}>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            Max: {availableSuppliers.find(s => s.id === selectedSupplierId)?.miktar} adet
                          </Text>
                        </div>
                      )}
                    </Col>
                    <Col span={4}>
                      <Button
                        type="primary"
                        onClick={() => {
                          if (selectedSupplierId && stockQuantity > 0) {
                            handleAddStockUpdate(selectedSupplierId, stockQuantity)
                            setSelectedSupplierId(null)
                            setStockQuantity(0)
                          }
                        }}
                        disabled={!selectedSupplierId || stockQuantity <= 0}
                      >
                        Ekle
                      </Button>
                    </Col>
                  </Row>

                  {/* Stock Updates List */}
                  {stockUpdates.length > 0 && (
                    <div>
                      <Divider />
                      <Text strong style={{ marginBottom: 8, display: 'block' }}>Stok Güncellemeleri:</Text>
                      <Space direction="vertical" style={{ width: '100%' }}>
                        {stockUpdates.map(update => {
                          const supplier = availableSuppliers.find(s => s.id === update.supplier_id)
                          return (
                            <Card key={update.supplier_id} size="small" style={{ backgroundColor: '#f6ffed', border: '1px solid #b7eb8f' }}>
                              <Row justify="space-between" align="middle">
                                <Col>
                                  <Space>
                                    <Text strong>{supplier?.name}</Text>
                                    <Tag color="blue">{supplier?.quality}</Tag>
                                    <Text>{update.quantity} adet</Text>
                                    <Text type="secondary">₺{supplier ? (Number(supplier.cost) * update.quantity).toFixed(2) : '0.00'}</Text>
                                  </Space>
                                </Col>
                                <Col>
                                  <Button
                                    type="link"
                                    size="small"
                                    danger
                                    onClick={() => handleRemoveStockUpdate(update.supplier_id)}
                                  >
                                    Kaldır
                                  </Button>
                                </Col>
                              </Row>
                            </Card>
                          )
                        })}
                      </Space>
                      <Divider />
                      <Row justify="space-between">
                        <Col>
                          <Text strong>Toplam Eklenen Stok: {stockUpdates.reduce((sum, update) => sum + update.quantity, 0)} adet</Text>
                        </Col>
                        <Col>
                          <Text strong>
                            Toplam Maliyet: ₺{stockUpdates.reduce((sum, update) => {
                              const supplier = availableSuppliers.find(s => s.id === update.supplier_id)
                              return sum + (supplier ? Number(supplier.cost) * update.quantity : 0)
                            }, 0).toFixed(2)}
                          </Text>
                        </Col>
                      </Row>
                    </div>
                  )}
                </Space>
              </Card>
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <Space>
                  <Button onClick={handleCloseModal}>
                    İptal
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleUpdateProduct}
                    loading={submitting}
                    disabled={stockUpdates.length === 0}
                  >
                    Stok Güncelle
                  </Button>
                </Space>
              </div>
            </Space>
            )}
          </div>
        ) : (
          // Add Mode: Regular Product Creation
          <Form
            form={form}
            layout="vertical"
            onFinish={handleAddProduct}
          >
            <Form.Item
              name="ad"
              label="Ürün Adı"
              rules={[{ required: true, message: 'Ürün adı gerekli!' }]}
            >
              <Input />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="miktar"
                  label="Miktar"
                  rules={[{ required: true, message: 'Miktar gerekli!' }]}
                >
                  <InputNumber min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="fiyat"
                  label="Fiyat (₺)"
                  rules={[{ required: true, message: 'Fiyat gerekli!' }]}
                >
                  <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Space>
                <Button onClick={handleCloseModal}>
                  İptal
                </Button>
                <Button type="primary" htmlType="submit" loading={submitting}>
                  Ürün Ekle
                </Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>

      {/* Tedarikçi Yönetimi Modal */}
      <Modal
        title={`${selectedProduct?.ad} - Tedarikçi Yönetimi`}
        open={isSupplierModalVisible}
        onCancel={handleCloseSupplierModal}
        footer={null}
        width={800}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* Product-specific supplier notice */}
          <Text type="secondary" style={{ fontSize: '14px' }}>
            Bu bölümde sadece <strong>{selectedProduct?.ad}</strong> ürünü için tedarikçiler yönetilir.
            Her ürünün kendine özel tedarikçileri vardır.
          </Text>

          {/* Tedarikçi Ekleme Formu */}
          <Card title="Yeni Tedarikçi Ekle" size="small">
            <Form
              form={supplierForm}
              layout="vertical"
              onFinish={handleAddSupplier}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="name"
                    label="Tedarikçi Adı"
                    rules={[{ required: true, message: 'Tedarikçi adı gerekli!' }]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="quality"
                    label="Kalite"
                    rules={[{ required: true, message: 'Kalite gerekli!' }]}
                  >
                    <Select placeholder="Kalite seçin">
                      <Select.Option value="Yüksek">Yüksek</Select.Option>
                      <Select.Option value="Orta">Orta</Select.Option>
                      <Select.Option value="Düşük">Düşük</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="lead_time"
                    label="Teslimat Süresi (Gün)"
                    rules={[{ required: true, message: 'Teslimat süresi gerekli!' }]}
                  >
                    <InputNumber min={1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="cost"
                    label="Maliyet (₺)"
                    rules={[{ required: true, message: 'Maliyet gerekli!' }]}
                  >
                    <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="miktar"
                    label="Mevcut Miktar"
                    rules={[{ required: true, message: 'Miktar gerekli!' }]}
                  >
                    <InputNumber min={1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Button type="primary" htmlType="submit" loading={submittingSupplier}>
                  Tedarikçi Ekle
                </Button>
              </Form.Item>
            </Form>
          </Card>

          {/* Tedarikçi Listesi */}
          <Card title="Tedarikçiler" size="small">
            <Spin spinning={loadingSuppliers}>
              {suppliers.length === 0 ? (
                <Text type="secondary">Bu ürün için henüz tedarikçi eklenmemiş.</Text>
              ) : (
                <Table
                  dataSource={suppliers}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  columns={[
                    {
                      title: 'Tedarikçi Adı',
                      dataIndex: 'name',
                      key: 'name'
                    },
                    {
                      title: 'Kalite',
                      dataIndex: 'quality',
                      key: 'quality',
                      render: (quality: string) => {
                        const color = quality === 'Yüksek' ? 'green' : quality === 'Orta' ? 'orange' : 'red'
                        return <Tag color={color}>{quality}</Tag>
                      }
                    },
                    {
                      title: 'Teslimat Süresi',
                      dataIndex: 'lead_time',
                      key: 'lead_time',
                      render: (leadTime: number | string) => `${leadTime} gün`
                    },
                    {
                      title: 'Maliyet',
                      dataIndex: 'cost',
                      key: 'cost',
                      render: (cost: number | string) => `₺${Number(cost).toFixed(2)}`
                    },
                    {
                      title: 'Mevcut Miktar',
                      dataIndex: 'miktar',
                      key: 'miktar',
                      render: (miktar: number | string) => `${Number(miktar)} adet`
                    },
                    {
                      title: 'İşlemler',
                      key: 'actions',
                      render: (record: Supplier) => (
                        <Button 
                          type="link" 
                          size="small" 
                          danger 
                          onClick={() => handleDeleteSupplier(record.id!)}
                        >
                          Sil
                        </Button>
                      )
                    }
                  ]}
                />
              )}
            </Spin>
          </Card>
        </Space>
      </Modal>
    </Layout>
  )
}

export default Dashboard
