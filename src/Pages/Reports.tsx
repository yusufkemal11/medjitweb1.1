import React, { useState, useEffect } from 'react'
import {
  Layout,
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Typography,
  Space,
  Tag,
  Spin,
  message,
  Tabs,
  Divider,
  Button,
  Dropdown,
  Avatar
} from 'antd'
import {
  MedicineBoxOutlined,
  ShopOutlined,
  DollarOutlined,
  BarChartOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined,
  DownOutlined,
  HomeOutlined,
  DatabaseOutlined
} from '@ant-design/icons'
import { apiService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography
const { TabPane } = Tabs

const Reports: React.FC = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [stockReport, setStockReport] = useState<any>(null)
  const [supplierReport, setSupplierReport] = useState<any>(null)

  useEffect(() => {
    loadStockReport()
  }, [])

  const loadStockReport = async () => {
    setLoading(true)
    try {
      const response = await apiService.getStockReport()
      if (response.success && response.data) {
        setStockReport(response.data)
      }
    } catch (error) {
      message.error('Stok raporu yüklenirken hata oluştu')
      console.error('Error loading stock report:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSupplierReport = async () => {
    setLoading(true)
    try {
      const response = await apiService.getSupplierReport()
      if (response.success && response.data) {
        setSupplierReport(response.data)
      }
    } catch (error) {
      message.error('Tedarikçi raporu yüklenirken hata oluştu')
      console.error('Error loading supplier report:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (key: string) => {
    if (key === 'supplier' && !supplierReport) {
      loadSupplierReport()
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

  const stockColumns = [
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
      render: (miktar: number) => `${miktar} adet`
    },
    {
      title: 'Fiyat',
      dataIndex: 'fiyat',
      key: 'fiyat',
      render: (fiyat: number) => `₺${fiyat.toFixed(2)}`
    },
    {
      title: 'Toplam Değer',
      dataIndex: 'toplam_deger',
      key: 'toplam_deger',
      render: (deger: number) => (
        <Text strong style={{ color: '#1890ff' }}>
          ₺{deger.toFixed(2)}
        </Text>
      )
    },
    {
      title: 'Tedarikçi Sayısı',
      dataIndex: 'tedarikci_sayisi',
      key: 'tedarikci_sayisi',
      render: (sayi: number) => (
        <Tag color={sayi > 0 ? 'green' : 'default'}>{sayi} tedarikçi</Tag>
      )
    },
    {
      title: 'Tedarikçi Toplam Stok',
      dataIndex: 'tedarikci_toplam_stok',
      key: 'tedarikci_toplam_stok',
      render: (stok: number) => `${stok} adet`
    }
  ]

  const supplierColumns = [
    {
      title: 'Tedarikçi Adı',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Ürün Adı',
      dataIndex: 'urun_adi',
      key: 'urun_adi'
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
      title: 'Mevcut Stok',
      dataIndex: 'miktar',
      key: 'miktar',
      render: (miktar: number) => `${miktar} adet`
    },
    {
      title: 'Teslimat Süresi',
      dataIndex: 'lead_time',
      key: 'lead_time',
      render: (time: number) => `${time} gün`
    },
    {
      title: 'Maliyet',
      dataIndex: 'cost',
      key: 'cost',
      render: (cost: number) => `₺${cost.toFixed(2)}`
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
                  <Button type="primary" icon={<BarChartOutlined />} block>
                    Raporlar
                  </Button>
                  <Link to="/analytics">
                    <Button type="text" icon={<BarChartOutlined />} block>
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
          <div>
            <Title level={2}>
              <FileTextOutlined style={{ marginRight: '12px' }} />
              Raporlar
            </Title>
            <Text type="secondary">Stok ve tedarikçi raporlarını görüntüleyin</Text>
          </div>

          <Tabs defaultActiveKey="stock" onChange={handleTabChange}>
            <TabPane
              tab={
                <span>
                  <MedicineBoxOutlined />
                  Stok Raporu
                </span>
              }
              key="stock"
            >
              <Spin spinning={loading}>
                {stockReport && (
                  <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    {/* Özet İstatistikler */}
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Toplam Ürün Sayısı"
                            value={stockReport.ozet?.toplam_urun_sayisi || 0}
                            prefix={<MedicineBoxOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Toplam Stok Miktarı"
                            value={stockReport.ozet?.toplam_stok_miktari || 0}
                            prefix={<ShopOutlined />}
                            valueStyle={{ color: '#52c41a' }}
                            suffix="adet"
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Toplam Stok Değeri"
                            value={stockReport.ozet?.toplam_stok_degeri || 0}
                            prefix={<DollarOutlined />}
                            precision={2}
                            valueStyle={{ color: '#722ed1' }}
                            suffix="₺"
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Ortalama Stok Miktarı"
                            value={stockReport.ozet?.ortalama_stok_miktari || 0}
                            valueStyle={{ color: '#faad14' }}
                            suffix="adet"
                          />
                        </Card>
                      </Col>
                    </Row>

                    {/* Stok Kategorileri */}
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={8}>
                        <Card>
                          <Statistic
                            title="Düşük Stok Ürünler"
                            value={stockReport.ozet?.dusuk_stok_urun_sayisi || 0}
                            valueStyle={{ color: '#ff4d4f' }}
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={8}>
                        <Card>
                          <Statistic
                            title="Orta Stok Ürünler"
                            value={stockReport.ozet?.orta_stok_urun_sayisi || 0}
                            valueStyle={{ color: '#faad14' }}
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={8}>
                        <Card>
                          <Statistic
                            title="Yüksek Stok Ürünler"
                            value={stockReport.ozet?.yuksek_stok_urun_sayisi || 0}
                            valueStyle={{ color: '#52c41a' }}
                          />
                        </Card>
                      </Col>
                    </Row>

                    {/* Ürün Detayları */}
                    <Card title="Ürün Detayları" extra={<Text type="secondary">Rapor Tarihi: {new Date(stockReport.rapor_tarihi).toLocaleString('tr-TR')}</Text>}>
                      <Table
                        columns={stockColumns}
                        dataSource={stockReport.urun_detaylari || []}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 800 }}
                      />
                    </Card>
                  </Space>
                )}
              </Spin>
            </TabPane>

            <TabPane
              tab={
                <span>
                  <ShopOutlined />
                  Tedarikçi Raporu
                </span>
              }
              key="supplier"
            >
              <Spin spinning={loading}>
                {supplierReport && (
                  <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    {/* Özet İstatistikler */}
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Toplam Tedarikçi Sayısı"
                            value={supplierReport.ozet?.toplam_tedarikci_sayisi || 0}
                            prefix={<ShopOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Toplam Mevcut Stok"
                            value={supplierReport.ozet?.toplam_mevcut_stok || 0}
                            valueStyle={{ color: '#52c41a' }}
                            suffix="adet"
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Ortalama Teslimat Süresi"
                            value={supplierReport.ozet?.ortalama_teslimat_suresi || 0}
                            precision={1}
                            valueStyle={{ color: '#faad14' }}
                            suffix="gün"
                          />
                        </Card>
                      </Col>
                      <Col xs={24} sm={12} md={6}>
                        <Card>
                          <Statistic
                            title="Ortalama Maliyet"
                            value={supplierReport.ozet?.ortalama_maliyet || 0}
                            prefix={<DollarOutlined />}
                            precision={2}
                            valueStyle={{ color: '#722ed1' }}
                            suffix="₺"
                          />
                        </Card>
                      </Col>
                    </Row>

                    {/* Kalite Dağılımı */}
                    {supplierReport.ozet?.kalite_dagilimi && (
                      <Card title="Kalite Bazında Dağılım">
                        <Row gutter={[16, 16]}>
                          {Object.entries(supplierReport.ozet.kalite_dagilimi).map(([key, value]: [string, any]) => (
                            <Col xs={24} sm={8} key={key}>
                              <Card size="small">
                                <Statistic
                                  title={key}
                                  value={value}
                                  valueStyle={{
                                    color: key === 'Yüksek' ? '#52c41a' : key === 'Orta' ? '#faad14' : '#ff4d4f'
                                  }}
                                />
                              </Card>
                            </Col>
                          ))}
                        </Row>
                      </Card>
                    )}

                    {/* Tedarikçi Detayları */}
                    <Card title="Tedarikçi Detayları" extra={<Text type="secondary">Rapor Tarihi: {new Date(supplierReport.rapor_tarihi).toLocaleString('tr-TR')}</Text>}>
                      <Table
                        columns={supplierColumns}
                        dataSource={supplierReport.tedarikci_detaylari || []}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 1000 }}
                      />
                    </Card>
                  </Space>
                )}
              </Spin>
            </TabPane>
          </Tabs>
        </Space>
        </Content>
      </Layout>
    </Layout>
  )
}

export default Reports

