import { useState, useEffect } from 'react';
import request from '../utils/request';
import BnbCard from '../components/BnbCard';

export default function List() {
  const [bnbList, setBnbList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // 搜索筛选
  const [keyword, setKeyword] = useState('');
  const [checkinDate, setCheckinDate] = useState('');
  const [checkoutDate, setCheckoutDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [styleTag, setStyleTag] = useState('');

  const styleOptions = ['苗族木屋', '吊脚楼', '田园民宿', '观景客栈', '精品民宿'];

  const fetchList = async (p = 1) => {
    setLoading(true);
    try {
      const params: any = { page: p, pageSize, sortBy };
      if (keyword) params.keyword = keyword;
      if (checkinDate) params.checkinDate = checkinDate;
      if (checkoutDate) params.checkoutDate = checkoutDate;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (styleTag) params.styleTag = styleTag;

      const res = await request.get('/bnb/list', { params });
      if (res.code === 200) {
        setBnbList(res.data.list);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error('获取民宿列表失败', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(page);
  }, [page, sortBy]);

  const handleSearch = () => {
    setPage(1);
    fetchList(1);
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="container" style={{ paddingTop: 'var(--space-lg)', paddingBottom: 'var(--space-2xl)' }}>
      {/* 搜索筛选区 */}
      <div style={{
        background: '#fff',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-lg)',
        marginBottom: 'var(--space-lg)',
        boxShadow: 'var(--shadow-light)',
      }}>
        <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-md)' }}>
          探索苗寨民宿
        </h2>

        {/* 搜索栏 */}
        <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="搜索民宿名称..."
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            style={{
              flex: 2,
              minWidth: '200px',
              height: '40px',
              padding: '0 var(--space-sm)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--font-size-md)',
            }}
          />
          <input
            type="date"
            placeholder="入住日期"
            value={checkinDate}
            onChange={e => setCheckinDate(e.target.value)}
            style={{
              flex: 1,
              minWidth: '140px',
              height: '40px',
              padding: '0 var(--space-sm)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--font-size-md)',
            }}
          />
          <input
            type="date"
            placeholder="离店日期"
            value={checkoutDate}
            onChange={e => setCheckoutDate(e.target.value)}
            style={{
              flex: 1,
              minWidth: '140px',
              height: '40px',
              padding: '0 var(--space-sm)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--font-size-md)',
            }}
          />
          <button className="btn-primary" onClick={handleSearch}>搜索</button>
        </div>

        {/* 筛选行 */}
        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)' }}>价格：</span>
          <input
            type="number"
            placeholder="最低价"
            value={minPrice}
            onChange={e => setMinPrice(e.target.value)}
            style={{
              width: '100px',
              height: '36px',
              padding: '0 var(--space-xs)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--font-size-sm)',
            }}
          />
          <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>
          <input
            type="number"
            placeholder="最高价"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
            style={{
              width: '100px',
              height: '36px',
              padding: '0 var(--space-xs)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--font-size-sm)',
            }}
          />
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)', marginLeft: 'var(--space-sm)' }}>风格：</span>
          <select
            value={styleTag}
            onChange={e => { setStyleTag(e.target.value); setPage(1); }}
            style={{
              height: '36px',
              padding: '0 var(--space-xs)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--font-size-sm)',
            }}
          >
            <option value="">全部</option>
            {styleOptions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)', marginLeft: 'var(--space-sm)' }}>排序：</span>
          <select
            value={sortBy}
            onChange={e => { setSortBy(e.target.value); setPage(1); }}
            style={{
              height: '36px',
              padding: '0 var(--space-xs)',
              border: '1px solid var(--color-border-primary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--font-size-sm)',
            }}
          >
            <option value="rating">评分最高</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
          </select>
        </div>
      </div>

      {/* 结果信息 */}
      <div style={{ marginBottom: 'var(--space-md)', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
        共找到 <strong>{total}</strong> 家民宿
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="loading-wrap">
          <span>🏠 正在搜索民宿...</span>
        </div>
      ) : bnbList.length === 0 ? (
        <div className="empty-wrap">
          <div className="empty-icon">🏠</div>
          <div className="empty-title">暂无符合条件的民宿</div>
          <div className="empty-desc">试试调整筛选条件或日期</div>
        </div>
      ) : (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 'var(--space-lg)',
          }}>
            {bnbList.map(bnb => (
              <BnbCard key={bnb.id} bnb={bnb} />
            ))}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 'var(--space-sm)',
              marginTop: 'var(--space-xl)',
            }}>
              <button
                className="btn-secondary"
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                style={{ height: '36px', fontSize: 'var(--font-size-sm)' }}
              >
                上一页
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  style={{
                    height: '36px',
                    minWidth: '36px',
                    padding: '0 var(--space-sm)',
                    background: p === page ? 'var(--color-primary)' : '#fff',
                    color: p === page ? '#fff' : 'var(--color-text-primary)',
                    border: '1px solid var(--color-border-primary)',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: p === page ? 600 : 400,
                  }}
                >
                  {p}
                </button>
              ))}
              <button
                className="btn-secondary"
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                style={{ height: '36px', fontSize: 'var(--font-size-sm)' }}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
