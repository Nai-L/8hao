import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, Popconfirm, message, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import request from '../utils/request';

const statusMap: Record<number, string> = { 1: '上架', 0: '下架' };
const statusColors: Record<number, string> = { 1: 'green', 0: 'red' };

const styleOptions = ['苗族木屋', '吊脚楼', '田园民宿', '观景客栈', '精品民宿'];
const facilityOptions = ['WiFi', '空调', '独立卫浴', '苗族特色', '观景阳台', '停车场', '早餐', '接送服务'];

export default function BnbList() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [keyword, setKeyword] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchList = async () => {
    setLoading(true);
    try {
      const params: any = { page, pageSize };
      if (keyword) params.keyword = keyword;
      const res = await request.get('/bnb/list', { params });
      if (res.code === 200) {
        setList(res.data.list);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, [page]);

  const handleSearch = () => {
    setPage(1);
    fetchList();
  };

  const handleAdd = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ status: 1, rating: 5.0, minPrice: 100 });
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditing(record);
    setModalOpen(true);
    form.setFieldsValue({
      name: record.name,
      address: record.address,
      styleTags: record.styleTags || [],
      facilityTags: record.facilityTags || [],
      description: record.description,
      status: record.status,
      minPrice: record.minPrice,
      coverImage: record.coverImage,
    });
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await request.delete(`/bnb/delete/${id}`);
      if (res.code === 200) {
        message.success('删除成功');
        fetchList();
      }
    } catch (err) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editing) {
        const res = await request.put(`/bnb/update/${editing.id}`, values);
        if (res.code === 200) message.success('更新成功');
      } else {
        const res = await request.post('/bnb/create', values);
        if (res.code === 200) message.success('创建成功');
      }
      setModalOpen(false);
      fetchList();
    } catch (err: any) {
      if (err?.message) message.error(err.message);
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '民宿名称', dataIndex: 'name', ellipsis: true },
    { title: '地址', dataIndex: 'address', ellipsis: true, width: 200 },
    {
      title: '风格标签', dataIndex: 'styleTags', width: 200,
      render: (tags: string[]) => tags?.map(t => <Tag key={t} color="blue">{t}</Tag>),
    },
    {
      title: '评分', dataIndex: 'rating', width: 80,
      render: (v: number) => <span style={{ color: '#FAAD14' }}>★ {v}</span>,
    },
    {
      title: '最低价', dataIndex: 'minPrice', width: 100,
      render: (v: number) => <span style={{ color: '#E85D2F' }}>¥{v}</span>,
    },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (v: number) => <Tag color={statusColors[v]}>{statusMap[v]}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 180,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除该民宿？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* 搜索栏 */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        <Input
          placeholder="搜索民宿名称..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onPressEnter={handleSearch}
          style={{ width: 280 }}
          prefix={<SearchOutlined />}
          allowClear
        />
        <Button type="primary" onClick={handleSearch}>搜索</Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增民宿</Button>
      </div>

      {/* 表格 */}
      <Table
        rowKey="id"
        columns={columns}
        dataSource={list}
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p) => setPage(p),
        }}
        scroll={{ x: 1000 }}
      />

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editing ? '编辑民宿' : '新增民宿'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={640}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="民宿名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="如：苗寨吊脚楼客栈" />
          </Form.Item>
          <Form.Item name="address" label="地址" rules={[{ required: true }]}>
            <Input placeholder="详细地址" />
          </Form.Item>
          <Form.Item name="coverImage" label="封面图片URL">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="styleTags" label="风格标签">
            <Select mode="multiple" placeholder="选择风格标签" options={styleOptions.map(s => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item name="facilityTags" label="设施标签">
            <Select mode="multiple" placeholder="选择设施标签" options={facilityOptions.map(f => ({ label: f, value: f }))} />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="minPrice" label="最低价格" style={{ flex: 1 }} rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} prefix="¥" />
            </Form.Item>
            <Form.Item name="status" label="状态" style={{ flex: 1 }}>
              <Select options={[{ label: '上架', value: 1 }, { label: '下架', value: 0 }]} />
            </Form.Item>
          </div>
          <Form.Item name="description" label="民宿介绍">
            <Input.TextArea rows={4} placeholder="介绍民宿特色与文化故事" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
