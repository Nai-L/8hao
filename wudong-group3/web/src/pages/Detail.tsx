import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import request from '../utils/request';

export default function Detail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [bnb, setBnb] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [calendar, setCalendar] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [favorited, setFavorited] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (id) fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await request.get(`/bnb/detail/${id}`);
      if (res.code === 200) {
        setBnb(res.data);

        // 获取房态日历(第一个房型的)
        if (res.data.roomTypes?.length > 0) {
          const calRes = await request.get('/room-calendar/list', {
            params: { roomTypeId: res.data.roomTypes[0].id },
          });
          if (calRes.code === 200) {
            setCalendar(calRes.data.list || []);
          }
        }

        // 获取评价
        const reviewRes = await request.get('/review/list', {
          params: { bnbId: id },
        });
        if (reviewRes.code === 200) {
          setReviews(reviewRes.data.list || []);
        }
      }
    } catch (err) {
      console.error('获取详情失败', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async () => {
    try {
      const res = await request.post('/favorite/toggle', { bnbId: parseInt(id!) });
      if (res.code === 200) {
        setFavorited(res.data.favorited);
      }
    } catch (err) {
      console.error('收藏操作失败', err);
    }
  };

  const renderStars = (rating: number) => '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));

  if (loading) {
    return (
      <div className="loading-wrap" style={{ minHeight: '60vh' }}>
        <div>
          <div style={{ fontSize: '48px', marginBottom: 'var(--space-md)' }}>🏠</div>
          <p>正在加载民宿详情...</p>
        </div>
      </div>
    );
  }

  if (!bnb) {
    return (
      <div className="empty-wrap" style={{ minHeight: '60vh' }}>
        <div className="empty-icon">🔍</div>
        <div className="empty-title">民宿不存在或已下架</div>
        <button className="btn-primary" style={{ marginTop: 'var(--space-md)' }} onClick={() => navigate('/list')}>
          返回列表
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 'var(--space-lg)', paddingBottom: 'var(--space-2xl)' }}>
      {/* 面包屑 */}
      <div style={{ marginBottom: 'var(--space-md)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)' }}>
        <a href="/list">民宿列表</a> &gt; <span>{bnb.name}</span>
      </div>

      {/* 主图轮播 */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '420px',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        background: '#f0f0f0',
        marginBottom: 'var(--space-lg)',
      }}>
        {bnb.images && bnb.images.length > 0 ? (
          <img
            src={bnb.images[activeImage] || bnb.coverImage}
            alt={bnb.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '80px',
            color: '#ccc',
          }}>
            🏠
          </div>
        )}
        {bnb.images && bnb.images.length > 1 && (
          <div style={{
            position: 'absolute',
            bottom: 'var(--space-md)',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '4px',
          }}>
            {bnb.images.map((_: string, i: number) => (
              <span
                key={i}
                onClick={() => setActiveImage(i)}
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: i === activeImage ? '#fff' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* 主体内容 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 'var(--space-lg)' }}>
        {/* 左侧 */}
        <div>
          {/* 标题与基本信息 */}
          <div style={{
            background: '#fff',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-lg)',
            marginBottom: 'var(--space-md)',
            boxShadow: 'var(--shadow-light)',
          }}>
            <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>
              {bnb.name}
            </h1>
            <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-text-tertiary)', marginBottom: 'var(--space-sm)' }}>
              📍 {bnb.address}
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center', marginBottom: 'var(--space-sm)' }}>
              <span style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-warning)' }}>
                {renderStars(bnb.rating)}
              </span>
              <span style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600 }}>{bnb.rating}</span>
              <span style={{ color: 'var(--color-text-tertiary)' }}>({bnb.reviewCount}条评价)</span>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap', marginBottom: 'var(--space-md)' }}>
              {bnb.styleTags?.map((t: string) => (
                <span key={t} className="tag tag-primary">{t}</span>
              ))}
              {bnb.facilityTags?.map((t: string) => (
                <span key={t} className="tag tag-green">{t}</span>
              ))}
            </div>
            <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {bnb.description || '暂无介绍'}
            </p>
          </div>

          {/* 房型列表 */}
          <div style={{
            background: '#fff',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-lg)',
            marginBottom: 'var(--space-md)',
            boxShadow: 'var(--shadow-light)',
          }}>
            <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 600, marginBottom: 'var(--space-md)' }}>
              可选房型
            </h2>
            {bnb.roomTypes?.length === 0 ? (
              <div className="empty-wrap" style={{ padding: 'var(--space-lg) 0' }}>
                <div className="empty-desc">暂无可用房型</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                {bnb.roomTypes?.map((room: any) => (
                  <div key={room.id} style={{
                    display: 'flex',
                    border: '1px solid var(--color-border-primary)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-md)',
                    gap: 'var(--space-md)',
                    alignItems: 'center',
                  }}>
                    <div style={{
                      width: '120px',
                      height: '80px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      flexShrink: 0,
                      background: '#f0f0f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '32px',
                    }}>
                      🛏️
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600, marginBottom: '4px' }}>{room.name}</h3>
                      <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)' }}>
                        {room.bedType} · {room.area}㎡ · 可住{room.capacity}人
                      </p>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        {room.facilities?.slice(0, 4).map((f: string) => (
                          <span key={f} className="tag tag-primary" style={{ fontSize: '11px' }}>{f}</span>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div className="price">
                        <span className="price-unit">¥</span>{room.basePrice}
                      </div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>/晚</div>
                      <button
                        className="btn-primary"
                        style={{ marginTop: 'var(--space-xs)', height: '32px', fontSize: 'var(--font-size-sm)' }}
                        onClick={() => navigate(`/booking/${room.id}`)}
                      >
                        预订
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 入住须知 */}
          {bnb.checkInInfo && (
            <div style={{
              background: '#fff',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              marginBottom: 'var(--space-md)',
              boxShadow: 'var(--shadow-light)',
            }}>
              <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 600, marginBottom: 'var(--space-md)' }}>📋 入住须知</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>入住时间：</span>
                  <strong>{bnb.checkInInfo.checkinTime}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>离店时间：</span>
                  <strong>{bnb.checkInInfo.checkoutTime}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>宠物政策：</span>
                  <strong>{bnb.checkInInfo.petPolicy}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>是否含早：</span>
                  <strong>{bnb.checkInInfo.hasBreakfast ? '含早餐' : '不含早餐'}</strong>
                </div>
              </div>
              {bnb.checkInInfo.cancelPolicy && (
                <div style={{ marginTop: 'var(--space-md)' }}>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>退订政策：</span>
                  <p style={{ marginTop: '4px', color: 'var(--color-text-secondary)' }}>{bnb.checkInInfo.cancelPolicy}</p>
                </div>
              )}
            </div>
          )}

          {/* 评价 */}
          <div style={{
            background: '#fff',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-lg)',
            boxShadow: 'var(--shadow-light)',
          }}>
            <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 600, marginBottom: 'var(--space-md)' }}>
              💬 住客评价 ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <div className="empty-wrap" style={{ padding: 'var(--space-lg) 0' }}>
                <div className="empty-desc">暂无评价</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                {reviews.map((r: any) => (
                  <div key={r.id} style={{
                    borderBottom: '1px solid var(--color-border-secondary)',
                    paddingBottom: 'var(--space-md)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)' }}>
                      <span style={{ fontWeight: 500 }}>用户{r.userId}</span>
                      <span style={{ color: 'var(--color-warning)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    </div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>{r.content}</p>
                    {r.reply && (
                      <div style={{
                        marginTop: 'var(--space-sm)',
                        padding: 'var(--space-sm)',
                        background: 'var(--color-bg-tertiary)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 'var(--font-size-sm)',
                      }}>
                        <strong>商家回复：</strong>{r.reply}
                      </div>
                    )}
                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', marginTop: 'var(--space-xs)' }}>
                      {new Date(r.createdAt).toLocaleDateString('zh-CN')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 右侧预订栏 */}
        <div style={{ position: 'sticky', top: '88px', alignSelf: 'start' }}>
          <div style={{
            background: '#fff',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-lg)',
            boxShadow: 'var(--shadow-medium)',
          }}>
            <div style={{ marginBottom: 'var(--space-md)' }}>
              <span className="price">
                <span className="price-unit">¥</span>{bnb.minPrice}
              </span>
              <span style={{ color: 'var(--color-text-tertiary)' }}> /晚起</span>
            </div>
            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
              <span style={{ color: 'var(--color-warning)' }}>{renderStars(bnb.rating)}</span> {bnb.rating} · {bnb.reviewCount}条评价
            </div>
            <button
              className="btn-primary"
              style={{ width: '100%', height: '48px', fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-sm)' }}
              onClick={() => {
                if (bnb.roomTypes?.length > 0) {
                  navigate(`/booking/${bnb.roomTypes[0].id}`);
                }
              }}
            >
              立即预订
            </button>
            <button
              className="btn-secondary"
              style={{ width: '100%', height: '44px' }}
              onClick={handleFavorite}
            >
              {favorited ? '❤️ 已收藏' : '🤍 收藏民宿'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
