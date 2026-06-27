import { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, Popconfirm, message, Select } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import request from '../utils/request';

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: '待支付', color: 'default' },
  paid: { label: '已支付', color: 'blue' },
  confirmed: { label: '已确认', color: 'cyan' },
  checked_in: { label: '已入住', color: 'green' },
  completed: { label: '已完成', color: 'green' },
  cancelled: { label: '已取消', color: 'red' },
  refunding: { label: '退款中', color: 'orange' },
  refunded: { label: '已退款', color: 'red' },
  rejected: { label: '已拒绝', color: 'red' },
};

export default function OrderList() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);

  const fetchList = async () => {
    setLoading(true);
    try {
      const params: any = { page, pageSize };
      if (filterStatus) params.status = filterStatus;
      const res = await request.get('/booking-order/admin-list', { params });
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

  useEffect(() => { fetchList(); }, [page, filterStatus]);

  const handleConfirm = async (id: number) => {
    try {
      const res = await request.put(`/booking-order/confirm/${id}`);
      if (res.code === 200) {
        message.success('已确认订单');
        fetchList();
      }
    } catch (err) {
      message.error('确认失败');
    }
  };

  const columns = [
    { title: '订单编号', dataIndex: 'orderNo', width: 180, ellipsis: true },
    { title: '用户ID', dataIndex: 'userId', width: 70 },
    { title: '民宿ID', dataIndex: 'bnbId', width: 70 },
    { title: '房型ID', dataIndex: 'roomTypeId', width: 70 },
    {
      title: '入住日期', dataIndex: 'checkinDate', width: 110,
      render: (v: string) => <span>{v}</span>,
    },
    {
      title: '离店日期', dataIndex: 'checkoutDate', width: 110,
      render: (v: string) => <span>{v}</span>,
    },
    { title: '晚数', dataIndex: 'nights', width: 60 },
    { title: '入住人', dataIndex: 'guestName', width: 80 },
    { title: '手机号', dataIndex: 'guestPhone', width: 120 },
    {
      title: '总价', dataIndex: 'totalPrice', width: 100,
      render: (v: number) => <span style={{ color: '#E85D2F', fontWeight: 600 }}>¥{v}</span>,
    },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (v: string) => {
        const cfg = statusMap[v] || { label: v, color: 'default' };
        return <Tag color={cfg.color}>{cfg.label}</Tag>;
      },
    },
    {
      title: '创建时间', dataIndex: 'createdAt', width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作', key: 'action', width: 100,
      render: (_: any, record: any) => (
        <Space>
          {record.status === 'paid' && (
            <Popconfirm title="确认该订单？" onConfirm={() => handleConfirm(record.id)}>
              <Button type="link" size="small" icon={<CheckCircleOutlined />}>确认</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        <Select
          placeholder="筛选订单状态"
          value={filterStatus}
          onChange={v => { setFilterStatus(v); setPage(1); }}
          style={{ width: 200 }}
          allowClear
          options={Object.entries(statusMap).map(([value, { label }]) => ({ label, value }))}
        />
        <span style={{ color: '#8C8C8C', lineHeight: '32px', fontSize: 12 }}>
          共 {total} 条记录
        </span>
      </div>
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
        scroll={{ x: 1400 }}
      />
    </div>
  );
}
