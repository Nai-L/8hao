import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Tag, Popconfirm, message, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import request from '../utils/request';

export default function RoomTypeList() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [bnbList, setBnbList] = useState<any[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchList = async () => {
    setLoading(true);
    try {
      const bnbs: any[] = [];
      // 获取所有民宿
      const bnbRes = await request.get('/bnb/list', { params: { page: 1, pageSize: 100 } });
      if (bnbRes.code === 200) {
        setBnbList(bnbRes.data.list);
        // 获取每个民宿的房型
        const allRoomTypes: any[] = [];
        for (const bnb of bnbRes.data.list) {
          try {
            const rtRes = await request.get(`/room-type/list/${bnb.id}`);
            if (rtRes.code === 200 && rtRes.data.list) {
              rtRes.data.list.forEach((rt: any) => {
                allRoomTypes.push({ ...rt, bnbName: bnb.name });
              });
            }
          } catch (e) {}
        }
        setList(allRoomTypes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, []);

  const handleAdd = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ capacity: 2, baseStock: 1 });
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditing(record);
    form.setFieldsValue({
      bnbId: record.bnbId,
      name: record.name,
      bedType: record.bedType,
      area: record.area,
      capacity: record.capacity,
      basePrice: record.basePrice,
      baseStock: record.baseStock,
      facilities: record.facilities || [],
      description: record.description,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await request.delete(`/room-type/delete/${id}`);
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
        const res = await request.put(`/room-type/update/${editing.id}`, values);
        if (res.code === 200) message.success('更新成功');
      } else {
        const res = await request.post('/room-type/create', values);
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
    { title: '所属民宿', dataIndex: 'bnbName', width: 150 },
    { title: '房型名称', dataIndex: 'name', width: 180 },
    { title: '床型', dataIndex: 'bedType', width: 100 },
    { title: '面积', dataIndex: 'area', width: 80, render: (v: number) => `${v}㎡` },
    { title: '容纳', dataIndex: 'capacity', width: 70, render: (v: number) => `${v}人` },
    {
      title: '基础价格', dataIndex: 'basePrice', width: 100,
      render: (v: number) => <span style={{ color: '#E85D2F', fontWeight: 600 }}>¥{v}</span>,
    },
    { title: '库存', dataIndex: 'baseStock', width: 70, render: (v: number) => `${v}间` },
    {
      title: '设施', dataIndex: 'facilities', width: 200,
      render: (tags: string[]) => tags?.map(t => <Tag key={t}>{t}</Tag>),
    },
    {
      title: '操作', key: 'action', width: 160,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除该房型？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增房型</Button>
      </div>
      <Table rowKey="id" columns={columns} dataSource={list} loading={loading} scroll={{ x: 1100 }} />

      <Modal
        title={editing ? '编辑房型' : '新增房型'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="bnbId" label="所属民宿" rules={[{ required: true }]}>
            <Select placeholder="选择民宿" options={bnbList.map(b => ({ label: b.name, value: b.id }))} />
          </Form.Item>
          <Form.Item name="name" label="房型名称" rules={[{ required: true }]}>
            <Input placeholder="如：苗族木屋大床房" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="bedType" label="床型" style={{ flex: 1 }} rules={[{ required: true }]}>
              <Select options={[
                { label: '大床', value: '大床' }, { label: '双床', value: '双床' },
                { label: '家庭床', value: '家庭床' }, { label: '单人床', value: '单人床' },
                { label: '榻榻米', value: '榻榻米' },
              ]} />
            </Form.Item>
            <Form.Item name="area" label="面积(㎡)" style={{ flex: 1 }} rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="capacity" label="容纳人数" style={{ flex: 1 }}>
              <InputNumber min={1} max={20} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="basePrice" label="基础价格(¥)" style={{ flex: 1 }} rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item name="baseStock" label="基础库存(间)">
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="facilities" label="设施">
            <Select mode="tags" placeholder="输入设施名称后回车添加" />
          </Form.Item>
          <Form.Item name="description" label="房型描述">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
