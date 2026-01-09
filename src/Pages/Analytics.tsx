import React, { useState, useEffect } from 'react'
import {
  Layout,
  Card,
  Row,
  Col,
  Typography,
  Space,
  Tag,
  Spin,
  message,
  Table,
  Alert,
  List,
  Button,
  Dropdown,
  Avatar,
  Divider
} from 'antd'
import {
  BarChartOutlined,
  MedicineBoxOutlined,
  WarningOutlined,
  TrophyOutlined,
  DollarOutlined,
  UserOutlined,
  LogoutOutlined,
  DownOutlined,
  HomeOutlined,
  FileTextOutlined,
  PieChartOutlined,
  DatabaseOutlined
} from '@ant-design/icons'
import { apiService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography

const Analytics: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [stockAnalytics, setStockAnalytics] = useState<any>(null)

  useEffect(() => {
    loadStockAnalytics()
  }, [])

  const loadStockAnalytics = async () => {
    setLoading(true)
    try {
      const response = await apiService.getStockAnalytics()
      if (response.success && response.data) {
        setStockAnalytics(response.data)
      }
    } catch (error) {
      message.error('Stok analizi yüklenirken hata oluştu')
      console.error('Error loading stock analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const { user, logout } = useAuth()
  const navigate = useNavigate()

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
                  <Button type="primary" icon={<BarChartOutlined />} block>
                    Analizler
                  </Button>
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
          <div>
            <Title level={2}>
              <BarChartOutlined style={{ marginRight: '12px' }} />
              Analizler
            </Title>
            <Text type="secondary">Stok analizlerini görüntüleyin</Text>
          </div>

          <Spin spinning={loading}>
            {stockAnalytics && (
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    {/* En Yüksek Stoklu Ürünler */}
                    <Card
                      title={
                        <Space>
                          <TrophyOutlined style={{ color: '#1890ff' }} />
                          <Text strong>En Yüksek Stoklu 5 Ürün</Text>
                        </Space>
                      }
                    >
                      <List
                        dataSource={stockAnalytics.en_yuksek_stoklu_urunler || []}
                        renderItem={(item: any, index: number) => (
                          <List.Item>
                            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                              <Space>
                                <Tag color="blue">{index + 1}</Tag>
                                <Text strong>{item.ad}</Text>
                                <Tag color="green">{item.miktar} adet</Tag>
                              </Space>
                              <Text type="secondary">₺{item.fiyat.toFixed(2)}</Text>
                            </Space>
                          </List.Item>
                        )}
                      />
                    </Card>

                    {/* En Değerli Ürünler */}
                    <Card
                      title={
                        <Space>
                          <DollarOutlined style={{ color: '#52c41a' }} />
                          <Text strong>En Değerli 5 Ürün (Miktar × Fiyat)</Text>
                        </Space>
                      }
                    >
                      <List
                        dataSource={stockAnalytics.en_degerli_urunler || []}
                        renderItem={(item: any, index: number) => (
                          <List.Item>
                            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                              <Space>
                                <Tag color="green">{index + 1}</Tag>
                                <Text strong>{item.ad}</Text>
                                <Tag color="blue">{item.miktar} adet × ₺{item.fiyat.toFixed(2)}</Tag>
                              </Space>
                              <Text strong style={{ color: '#52c41a', fontSize: '16px' }}>
                                ₺{item.toplam_deger.toFixed(2)}
                              </Text>
                            </Space>
                          </List.Item>
                        )}
                      />
                    </Card>

                    {/* Düşük Stok Uyarıları */}
                    {stockAnalytics.dusuk_stok_uyarilari && stockAnalytics.dusuk_stok_uyarilari.length > 0 && (
                      <Card
                        title={
                          <Space>
                            <WarningOutlined style={{ color: '#ff4d4f' }} />
                            <Text strong>Düşük Stok Uyarıları</Text>
                          </Space>
                      }
                      >
                        <Alert
                          message={`${stockAnalytics.dusuk_stok_uyarilari.length} ürün düşük stok seviyesinde`}
                          type="warning"
                          showIcon
                          style={{ marginBottom: 16 }}
                        />
                        <List
                          dataSource={stockAnalytics.dusuk_stok_uyarilari}
                          renderItem={(item: any) => (
                            <List.Item>
                              <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                                <Space>
                                  <Text strong>{item.ad}</Text>
                                  <Tag color="orange">{item.miktar} adet</Tag>
                                </Space>
                                <Text type="secondary">Kritik seviye: {item.kritik_seviye || 50} adet</Text>
                              </Space>
                            </List.Item>
                          )}
                        />
                      </Card>
                    )}

                    {/* Stok Dağılımı */}
                    {stockAnalytics.stok_dagilimi && (
                      <Card title="Stok Dağılımı">
                        <Row gutter={[16, 16]}>
                          {Object.entries(stockAnalytics.stok_dagilimi).map(([key, value]: [string, any]) => (
                            <Col xs={24} sm={12} md={6} key={key}>
                              <Card size="small">
                                <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
                                  <Text type="secondary">{key}</Text>
                                  <Text strong style={{ fontSize: '24px', color: '#1890ff' }}>
                                    {value} ürün
                                  </Text>
                                </Space>
                              </Card>
                            </Col>
                          ))}
                        </Row>
                      </Card>
                    )}

                    {/* Ortalama Tedarikçi Sayısı */}
                    {stockAnalytics.ortalama_tedarikci_sayisi !== undefined && (
                      <Card title="İstatistikler">
                        <Row gutter={[16, 16]}>
                          <Col xs={24} sm={12}>
                            <Card size="small">
                              <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
                                <Text type="secondary">Ürün Başına Ortalama Tedarikçi Sayısı</Text>
                                <Text strong style={{ fontSize: '32px', color: '#722ed1' }}>
                                  {stockAnalytics.ortalama_tedarikci_sayisi.toFixed(2)}
                                </Text>
                              </Space>
                            </Card>
                          </Col>
                        </Row>
                      </Card>
                    )}
                  </Space>
                )}
              </Spin>
        </Space>
        </Content>
      </Layout>
    </Layout>
  )
}

export default Analytics

