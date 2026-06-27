import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import request from '../utils/request';

export default function Booking() {
  const { roomTypeId } = useParams<{ roomTypeId: string }>();
  const navigate = useNavigate();

  const [roomType, setRoomType] = useState<any>(null);
  const [bnb, setBnb] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 表单
  const [checkinDate, setCheckinDate] = useState('');
  const [checkoutDate, setCheckoutDate] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [roomCount, setRoomCount] = useState(1);
  const [remark, setRemark] = useState('');
  const [nights, setNights] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (roomTypeId) fetchRoomType();
  }, [roomTypeId]);

  useEffect(() => {
    if (checkinDate && checkoutDate) {
      const checkin = new Date(checkinDate);
      const checkout = new Date(checkoutDate);
      if (checkout > checkin) {
        const n = Math.round((checkout.getTime() - checkin.getTime()) / 86400000);
        setNights(n);
        if (roomType) {
          setTotalPrice(roomType.basePrice * n * roomCount);
        }
      }
    }
  }, [checkinDate, checkoutDate, roomCount, roomType]);

  const fetchRoomType = async () => {
    setLoading(true);
    try {
      const res = await request.get(`/room-type/detail/${roomTypeId}`);
      if (res.code === 200) {
        setRoomType(res.data);
        // 获取民宿信息
        const bnbRes = await request.get(`/bnb/detail/${res.data.bnbId}`);
        if (bnbRes.code === 200) {
          setBnb(bnbRes.data);
        }
      }
    } catch (err) {
      console.error('获取房型信息失败', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!checkinDate || !checkoutDate || !guestName || !guestPhone) {
      alert('请填写完整信息');
      return;
    }
    if (!guestPhone.match(/^1[3-9]\d{9}$/)) {
      alert('请输入正确的手机号');
      return;
    }

    setSubmitting(true);
    try {
      const res = await request.post('/booking-order/create', {
        bnbId: bnb?.id,
        roomTypeId: parseInt(roomTypeId!),
        checkinDate,
        checkoutDate,
        guestName,
        guestPhone,
        guestCount,
        roomCount,
        remark,
      });
      if (res.code === 200) {
        alert('预订成功！订单号：' + res.data.orderNo);
        navigate('/list');
      } else {
        alert(res.message || '预订失败');
      }
    } catch (err: any) {
      alert('预订失败：' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-wrap" style={{ minHeight: '60vh' }}>
        <p>正在加载预订信息...</p>
      </div>
    );
  }

  if (!roomType) {
    return (
      <div className="empty-wrap" style={{ minHeight: '60vh' }}>
        <div className="empty-icon">🔍</div>
        <div className="empty-title">房型不存在</div>
        <button className="btn-primary" style={{ marginTop: 'var(--space-md)' }} onClick={() => navigate('/list')}>
          返回列表
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 'var(--space-lg)', paddingBottom: 'var(--space-2xl)', maxWidth: '800px' }}>
      <div style={{ marginBottom: 'var(--space-md)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)' }}>
        <a href="/list">民宿列表</a> &gt; <a href={`/detail/${bnb?.id}`}>{bnb?.name}</a> &gt; <span>预订</span>
      </div>

      <div style={{
        background: '#fff',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-xl)',
        boxShadow: 'var(--shadow-medium)',
      }}>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>
          确认预订
        </h1>

        {/* 房型信息 */}
        <div style={{
          padding: 'var(--space-md)',
          background: 'var(--color-bg-tertiary)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 'var(--space-lg)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontWeight: 600 }}>{bnb?.name} - {roomType.name}</h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)' }}>
                {roomType.bedType} · {roomType.area}㎡ · 可住{roomType.capacity}人
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="price"><span className="price-unit">¥</span>{roomType.basePrice}</span>
              <span style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--font-size-sm)' }}> /晚</span>
            </div>
          </div>
        </div>

        {/* 预订表单 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div>
              <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 500 }}>入住日期 *</label>
              <input
                type="date"
                value={checkinDate}
                onChange={e => setCheckinDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                style={{
                  width: '100%',
                  height: '40px',
                  padding: '0 var(--space-sm)',
                  border: '1px solid var(--color-border-primary)',
                  borderRadius: 'var(--radius-md)',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 500 }}>离店日期 *</label>
              <input
                type="date"
                value={checkoutDate}
                onChange={e => setCheckoutDate(e.target.value)}
                min={checkinDate || new Date().toISOString().split('T')[0]}
                style={{
                  width: '100%',
                  height: '40px',
                  padding: '0 var(--space-sm)',
                  border: '1px solid var(--color-border-primary)',
                  borderRadius: 'var(--radius-md)',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div>
              <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 500 }}>入住人姓名 *</label>
              <input
                type="text"
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                placeholder="请输入姓名"
                style={{
                  width: '100%',
                  height: '40px',
                  padding: '0 var(--space-sm)',
                  border: '1px solid var(--color-border-primary)',
                  borderRadius: 'var(--radius-md)',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 500 }}>手机号 *</label>
              <input
                type="tel"
                value={guestPhone}
                onChange={e => setGuestPhone(e.target.value)}
                placeholder="请输入手机号"
                style={{
                  width: '100%',
                  height: '40px',
                  padding: '0 var(--space-sm)',
                  border: '1px solid var(--color-border-primary)',
                  borderRadius: 'var(--radius-md)',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div>
              <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 500 }}>入住人数</label>
              <select
                value={guestCount}
                onChange={e => setGuestCount(parseInt(e.target.value))}
                style={{
                  width: '100%',
                  height: '40px',
                  padding: '0 var(--space-sm)',
                  border: '1px solid var(--color-border-primary)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                {Array.from({ length: roomType?.capacity || 4 }, (_, i) => i + 1).map(n => (
                  <option key={n} value={n}>{n}人</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 500 }}>预订间数</label>
              <select
                value={roomCount}
                onChange={e => setRoomCount(parseInt(e.target.value))}
                style={{
                  width: '100%',
                  height: '40px',
                  padding: '0 var(--space-sm)',
                  border: '1px solid var(--color-border-primary)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n}间</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 'var(--space-xs)', fontWeight: 500 }}>备注</label>
            <textarea
              value={remark}
              onChange={e => setRemark(e.target.value)}
              placeholder="如有特殊需求，请在此备注"
              rows={3}
              style={{
                width: '100%',
                padding: 'var(--space-sm)',
                border: '1px solid var(--color-border-primary)',
                borderRadius: 'var(--radius-md)',
                resize: 'vertical',
              }}
            />
          </div>

          {/* 价格明细 */}
          {nights > 0 && (
            <div style={{
              borderTop: '1px solid var(--color-border-primary)',
              paddingTop: 'var(--space-md)',
              marginTop: 'var(--space-sm)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>
                  ¥{roomType.basePrice} × {nights}晚 × {roomCount}间
                </span>
                <span>¥{roomType.basePrice * nights * roomCount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 'var(--font-size-lg)', marginTop: 'var(--space-sm)' }}>
                <span>合计</span>
                <span className="price">¥{totalPrice}</span>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
            <button
              className="btn-secondary"
              style={{ flex: 1, height: '48px', fontSize: 'var(--font-size-lg)' }}
              onClick={() => navigate(-1)}
            >
              取消
            </button>
            <button
              className="btn-primary"
              style={{ flex: 2, height: '48px', fontSize: 'var(--font-size-lg)' }}
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? '提交中...' : '确认预订'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
