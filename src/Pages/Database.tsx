import React, { useState, useEffect } from 'react'
import {
  Layout,
  Card,
  Table,
  Typography,
  Space,
  Tag,
  Spin,
  message,
  Button,
  Dropdown,
  Avatar,
  Divider,
  Input,
  Row,
  Col,
  Descriptions,
  Modal
} from 'antd'
import {
  DatabaseOutlined,
  MedicineBoxOutlined,
  UserOutlined,
  LogoutOutlined,
  DownOutlined,
  HomeOutlined,
  FileTextOutlined,
  BarChartOutlined,
  SearchOutlined,
  EyeOutlined
} from '@ant-design/icons'
import { apiService, Product } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography
const { Search } = Input

const Database: React.FC = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [productSearchText, setProductSearchText] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [productDetailVisible, setProductDetailVisible] = useState(false)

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

  const userMenuItems = [
    {
      key: 'dashboard',
      label: <Link to="/dashboard">Dashboard</Link>,
      icon: <HomeOutlined />
    },
    {
      key: 'logout',
      label: 'Çıkış Yap',
      icon: <LogoutOutlined />,
      onClick: handleLogout
    }
  ]

  const handleViewProduct = async (product: Product) => {
    setSelectedProduct(product)
    // Load suppliers for this product
    try {
      const response = await apiService.getSuppliersByProduct(product.id!)
      if (response.success && response.data) {
        setSelectedProduct({ ...product, suppliers: response.data } as any)
      }
    } catch (error) {
      console.error('Error loading suppliers for product:', error)
    }
    setProductDetailVisible(true)
  }

  const filteredProducts = products.filter(product =>
    product.ad.toLowerCase().includes(productSearchText.toLowerCase())
  )

  const productColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      sorter: (a: Product, b: Product) => (a.id || 0) - (b.id || 0)
    },
    {
      title: 'Ürün Adı',
      dataIndex: 'ad',
      key: 'ad',
      sorter: (a: Product, b: Product) => a.ad.localeCompare(b.ad),
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Miktar',
      dataIndex: 'miktar',
      key: 'miktar',
      sorter: (a: Product, b: Product) => Number(a.miktar) - Number(b.miktar),
      render: (miktar: number | string) => {
        const m = Number(miktar)
        let color = 'green'
        if (m === 0) color = 'red'
        else if (m < 50) color = 'orange'
        return <Tag color={color}>{m} adet</Tag>
      }
    },
    {
      title: 'Fiyat',
      dataIndex: 'fiyat',
      key: 'fiyat',
      sorter: (a: Product, b: Product) => Number(a.fiyat) - Number(b.fiyat),
      render: (fiyat: number | string) => `₺${Number(fiyat).toFixed(2)}`
    },
    {
      title: 'Toplam Değer',
      key: 'total_value',
      render: (record: Product) => {
        const total = Number(record.miktar) * Number(record.fiyat)
        return <Text strong style={{ color: '#1890ff' }}>₺{total.toFixed(2)}</Text>
      }
    },
    {
      title: 'Oluşturma Tarihi',
      dataIndex: 'olusturma_tarihi',
      key: 'olusturma_tarihi',
      render: (date: string) => {
        if (!date) return '-'
        return new Date(date).toLocaleString('tr-TR')
      }
    },
    {
      title: 'Güncelleme Tarihi',
      dataIndex: 'guncelleme_tarihi',
      key: 'guncelleme_tarihi',
      render: (date: string) => {
        if (!date) return '-'
        return new Date(date).toLocaleString('tr-TR')
      }
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (record: Product) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewProduct(record)}
        >
          Detay
        </Button>
      )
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
              <Link to="/dashboard">
                <Button type="default" icon={<HomeOutlined />} block>
                  Dashboard
                </Button>
              </Link>
              
              <Divider />
              
              <div>
                <Title level={5}>Hızlı Erişim</Title>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Link to="/reports">
                    <Button type="text" icon={<FileTextOutlined />} block>
                      Raporlar
                    </Button>
                  </Link>
                  <Link to="/analytics">
                    <Button type="text" icon={<BarChartOutlined />} block>
                      Analizler
                    </Button>
                  </Link>
                  <Button type="primary" icon={<DatabaseOutlined />} block>
                    Veritabanı
                  </Button>
                </Space>
              </div>
            </Space>
          </div>
        </Sider>
        
        <Content style={{ padding: '24px', background: '#f0f2f5' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Title level={2}>
                <DatabaseOutlined style={{ marginRight: '12px' }} />
                Veritabanı Görüntüleme
              </Title>
              <Text type="secondary">Ürün verilerini görüntüleyin</Text>
            </div>

            <Card>
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <Row gutter={16}>
                  <Col xs={24} sm={12} md={8}>
                    <Search
                      placeholder="Ürün adı ile ara..."
                      allowClear
                      enterButton={<SearchOutlined />}
                      size="large"
                      value={productSearchText}
                      onChange={(e) => setProductSearchText(e.target.value)}
                    />
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <Text type="secondary">
                      Toplam: <Text strong>{filteredProducts.length}</Text> ürün
                    </Text>
                  </Col>
                </Row>
                <Spin spinning={loading}>
                  <Table
                    columns={productColumns}
                    dataSource={filteredProducts}
                    rowKey="id"
                    pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Toplam ${total} ürün` }}
                    scroll={{ x: 1000 }}
                  />
                </Spin>
              </Space>
            </Card>
          </Space>
        </Content>
      </Layout>

      {/* Ürün Detay Modal */}
      <Modal
        title={`Ürün Detayları - ${selectedProduct?.ad}`}
        open={productDetailVisible}
        onCancel={() => {
          setProductDetailVisible(false)
          setSelectedProduct(null)
        }}
        footer={null}
        width={800}
      >
        {selectedProduct && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="ID">{selectedProduct.id}</Descriptions.Item>
            <Descriptions.Item label="Ürün Adı">{selectedProduct.ad}</Descriptions.Item>
            <Descriptions.Item label="Miktar">
              <Tag color={Number(selectedProduct.miktar) < 50 ? 'orange' : 'green'}>
                {selectedProduct.miktar} adet
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Fiyat">₺{Number(selectedProduct.fiyat).toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="Toplam Değer" span={2}>
              <Text strong style={{ color: '#1890ff', fontSize: '16px' }}>
                ₺{(Number(selectedProduct.miktar) * Number(selectedProduct.fiyat)).toFixed(2)}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Oluşturma Tarihi" span={2}>
              {selectedProduct.olusturma_tarihi
                ? new Date(selectedProduct.olusturma_tarihi).toLocaleString('tr-TR')
                : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Güncelleme Tarihi" span={2}>
              {selectedProduct.guncelleme_tarihi
                ? new Date(selectedProduct.guncelleme_tarihi).toLocaleString('tr-TR')
                : '-'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

    </Layout>
  )
}

export default Database

