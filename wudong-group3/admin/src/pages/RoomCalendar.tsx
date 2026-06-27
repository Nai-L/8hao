import { useState, useEffect } from 'react';
import { Card, Select, Calendar, Badge, Modal, Form, InputNumber, Button, message, Space, Tag } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, MinusCircleOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import request from '../utils/request';

interface CalendarData {
  date: string;
  availableStock: number;
  price: number;
  status: number; // 1=可订 2=已满 3=不可订
}

const statusConfig: Record<number, { label: string; color: string; icon: React.ReactNode }> = {
  1: { label: '可订', color: 'green', icon: <CheckCircleOutlined /> },
  2: { label: '已满', color: 'orange', icon: <MinusCircleOutlined /> },
  3: { label: '不可订', color: 'red', icon: <CloseCircleOutlined /> },
};

export default function RoomCalendar() {
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [bnbs, setBnbs] = useState<any[]>([]);
  const [selectedBnbId, setSelectedBnbId] = useState<number | null>(null);
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<number | null>(null);
  const [selectedRoomType, setSelectedRoomType] = useState<any>(null);
  const [calendarData, setCalendarData] = useState<Record<string, CalendarData>>({});
  const [loading, setLoading] = useState(false);

  // 批量设置弹窗
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [batchForm] = Form.useForm();

  // 获取民宿列表
  useEffect(() => {
    const fetchBnbs = async () => {
      try {
        const res = await request.get('/bnb/list', { params: { page: 1, pageSize: 100 } });
        if (res.code === 200) setBnbs(res.data.list);
      } catch (e) {}
    };
    fetchBnbs();
  }, []);

  // 选择民宿后加载房型
  useEffect(() => {
    if (!selectedBnbId) { setRoomTypes([]); return; }
    const fetchRoomTypes = async () => {
      try {
        const res = await request.get(`/room-type/list/${selectedBnbId}`);
        if (res.code === 200) {
          setRoomTypes(res.data.list || []);
          setSelectedRoomTypeId(null);
          setSelectedRoomType(null);
          setCalendarData({});
        }
      } catch (e) {}
    };
    fetchRoomTypes();
  }, [selectedBnbId]);

  // 选择房型后加载日历
  useEffect(() => {
    if (!selectedRoomTypeId) { setCalendarData({}); return; }
    const fetchCalendar = async () => {
      setLoading(true);
      try {
        const today = dayjs().format('YYYY-MM-DD');
        const future = dayjs().add(90, 'day').format('YYYY-MM-DD');
        const res = await request.get('/room-calendar/list', {
          params: { roomTypeId: selectedRoomTypeId, startDate: today, endDate: future },
        });
        if (res.code === 200) {
          const map: Record<string, CalendarData> = {};
          (res.data.list || []).forEach((item: CalendarData) => {
            map[item.date] = item;
          });
          setCalendarData(map);

          const rt = roomTypes.find(r => r.id === selectedRoomTypeId);
          setSelectedRoomType(rt || null);
        }
      } catch (e) {}
      finally { setLoading(false); }
    };
    fetchCalendar();
  }, [selectedRoomTypeId, roomTypes]);

  // 点击日期 → 打开设置弹窗
  const handleDateSelect = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    if (date.isBefore(dayjs(), 'day')) {
      message.warning('不能设置过去的日期');
      return;
    }
    setSelectedDate(dateStr);
    const existing = calendarData[dateStr];
    batchForm.setFieldsValue({
      startDate: dateStr,
      endDate: dateStr,
      availableStock: existing?.availableStock ?? selectedRoomType?.baseStock ?? 1,
      price: existing?.price || 0,
      status: existing?.status ?? 1,
    });
    setBatchModalOpen(true);
  };

  // 批量设置房态
  const handleBatchSet = async () => {
    try {
      const values = await batchForm.validateFields();
      const res = await request.post('/room-calendar/batch-set', {
        roomTypeId: selectedRoomTypeId,
        startDate: values.startDate,
        endDate: values.endDate,
        availableStock: values.availableStock,
        price: values.price,
        status: values.status,
      });
      if (res.code === 200) {
        message.success(`批量设置成功！已设置 ${res.data.dates.length} 天`);

        // 刷新日历数据
        const newMap = { ...calendarData };
        res.data.dates.forEach((date: string) => {
          newMap[date] = {
            date,
            availableStock: values.availableStock,
            price: values.price,
            status: values.status,
          };
        });
        setCalendarData(newMap);
      }
    } catch (err: any) {
      if (err?.message) message.error(err.message);
    }
    setBatchModalOpen(false);
  };

  // 自定义日历单元格渲染
  const dateCellRender = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD');
    const item = calendarData[dateStr];
    const isPast = date.isBefore(dayjs(), 'day');

    if (isPast) {
      return (
        <div style={{ textAlign: 'center', padding: '2px 0' }}>
          <div style={{ fontSize: 12, color: '#bfbfbf', cursor: 'not-allowed' }}>已过</div>
        </div>
      );
    }

    if (!item) {
      // 使用基础库存和价格
      return (
        <div style={{ textAlign: 'center', padding: '2px 0', cursor: 'pointer' }}>
          <div style={{ fontSize: 11, color: '#52C41A' }}>可订</div>
          {selectedRoomType && (
            <div style={{ fontSize: 12, color: '#E85D2F', fontWeight: 500 }}>
              ¥{selectedRoomType.basePrice}
            </div>
          )}
          <div style={{ fontSize: 10, color: '#8C8C8C' }}>
            余{selectedRoomType?.baseStock || 1}间
          </div>
        </div>
      );
    }

    const config = statusConfig[item.status] || statusConfig[1];
    return (
      <div style={{ textAlign: 'center', padding: '2px 0', cursor: 'pointer' }}>
        <Badge status={config.color as any} text={
          <span style={{ fontSize: 11, color: config.color === 'green' ? '#52C41A' : config.color === 'orange' ? '#FAAD14' : '#FF4D4F' }}>
            {config.label}
          </span>
        } />
        {item.price > 0 && (
          <div style={{ fontSize: 12, color: '#E85D2F', fontWeight: 500 }}>
            ¥{item.price}
          </div>
        )}
        <div style={{ fontSize: 10, color: '#8C8C8C' }}>
          余{item.availableStock}间
        </div>
      </div>
    );
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24, fontSize: 20, fontWeight: 600 }}>
        📅 房态日历管理
      </h2>

      {/* 选择民宿和房型 */}
      <Card style={{ marginBottom: 16 }}>
        <Space size="large">
          <div>
            <span style={{ marginRight: 8, color: '#595959' }}>选择民宿：</span>
            <Select
              placeholder="请选择民宿"
              value={selectedBnbId}
              onChange={v => { setSelectedBnbId(v); setSelectedRoomTypeId(null); }}
              style={{ width: 240 }}
              allowClear
              options={bnbs.map(b => ({ label: b.name, value: b.id }))}
            />
          </div>
          <div>
            <span style={{ marginRight: 8, color: '#595959' }}>选择房型：</span>
            <Select
              placeholder="请选择房型"
              value={selectedRoomTypeId}
              onChange={v => setSelectedRoomTypeId(v)}
              style={{ width: 240 }}
              disabled={!selectedBnbId}
              allowClear
              options={roomTypes.map(r => ({
                label: `${r.name} (¥${r.basePrice}/晚)`,
                value: r.id,
              }))}
            />
          </div>
          {selectedRoomType && (
            <Tag color="blue" style={{ padding: '4px 12px' }}>
              基础价 ¥{selectedRoomType.basePrice} · 库存 {selectedRoomType.baseStock}间
            </Tag>
          )}
        </Space>
      </Card>

      {/* 日历 */}
      {selectedRoomTypeId ? (
        <Card loading={loading}>
          <Calendar
            fullCellRender={dateCellRender}
            onSelect={handleDateSelect}
            validRange={[dayjs(), dayjs().add(90, 'day')]}
          />
          <div style={{ marginTop: 16, display: 'flex', gap: 24, justifyContent: 'center' }}>
            <Space><Badge status="green" /><span>可订 (库存&gt;0)</span></Space>
            <Space><Badge status="orange" /><span>已满 (库存=0)</span></Space>
            <Space><Badge status="red" /><span>不可订 (商家设置)</span></Space>
            <span style={{ color: '#8C8C8C', fontSize: 12 }}>默认显示为"可订"，使用基础价格和库存</span>
          </div>
          <div style={{ textAlign: 'center', marginTop: 8, color: '#8C8C8C', fontSize: 12 }}>
            点击日期可设置该天的库存、价格和状态
          </div>
        </Card>
      ) : (
        <Card style={{ textAlign: 'center', padding: '80px 0', color: '#8C8C8C' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📅</div>
          <div style={{ fontSize: 16, marginBottom: 8 }}>请选择民宿和房型</div>
          <div style={{ fontSize: 13 }}>选择后展示未来 90 天房态日历，点击日期可批量设置库存与价格</div>
        </Card>
      )}

      {/* 批量设置弹窗 */}
      <Modal
        title="设置房态"
        open={batchModalOpen}
        onOk={handleBatchSet}
        onCancel={() => setBatchModalOpen(false)}
        okText="保存设置"
        width={500}
      >
        <Form form={batchForm} layout="vertical">
          <Form.Item name="startDate" label="开始日期" rules={[{ required: true }]}>
            <Select style={{ width: '100%' }} disabled>
              <Select.Option value={selectedDate}>{selectedDate}</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="endDate" label="结束日期">
            <Select style={{ width: '100%' }}>
              <Select.Option value={selectedDate}>{selectedDate}（单日）</Select.Option>
              {Array.from({ length: 14 }, (_, i) => {
                const d = dayjs(selectedDate).add(i + 1, 'day').format('YYYY-MM-DD');
                return <Select.Option key={d} value={d}>{d}</Select.Option>;
              })}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select
              options={[
                { label: '可订', value: 1 },
                { label: '已满', value: 2 },
                { label: '不可订', value: 3 },
              ]}
            />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="availableStock" label="可用库存(间)" style={{ flex: 1 }}>
              <InputNumber min={0} max={999} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="price" label="价格(¥/晚)" style={{ flex: 1 }} extra="填0则使用基础价">
              <InputNumber min={0} style={{ width: '100%' }} placeholder="0=基础价" />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
