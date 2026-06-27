import { useNavigate } from 'react-router-dom';

interface BnbCardProps {
  bnb: {
    id: number;
    name: string;
    coverImage: string;
    address: string;
    rating: number;
    reviewCount: number;
    minPrice: number;
    styleTags?: string[];
    facilityTags?: string[];
  };
}

export default function BnbCard({ bnb }: BnbCardProps) {
  const navigate = useNavigate();

  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);
    return (
      <span className="stars">
        {'★'.repeat(full)}
        {half ? '☆' : ''}
        {'☆'.repeat(empty)}
      </span>
    );
  };

  return (
    <div
      className="card"
      onClick={() => navigate(`/detail/${bnb.id}`)}
      style={{ cursor: 'pointer' }}
    >
      <div style={{
        width: '100%',
        height: '220px',
        overflow: 'hidden',
        background: '#f0f0f0',
      }}>
        {bnb.coverImage ? (
          <img
            src={bnb.coverImage}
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
            fontSize: '48px',
            color: '#ccc',
          }}>
            🏠
          </div>
        )}
      </div>
      <div style={{ padding: 'var(--space-md)' }}>
        <h3 style={{
          fontSize: 'var(--font-size-lg)',
          fontWeight: 600,
          marginBottom: 'var(--space-xs)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {bnb.name}
        </h3>
        <p style={{
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-text-tertiary)',
          marginBottom: 'var(--space-sm)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          📍 {bnb.address}
        </p>
        <div style={{ display: 'flex', gap: '4px', marginBottom: 'var(--space-sm)', flexWrap: 'wrap' }}>
          {bnb.styleTags?.slice(0, 3).map(tag => (
            <span key={tag} className="tag tag-primary">{tag}</span>
          ))}
          {bnb.facilityTags?.slice(0, 2).map(tag => (
            <span key={tag} className="tag tag-green">{tag}</span>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            {renderStars(bnb.rating)}
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', marginLeft: '4px' }}>
              {bnb.rating} ({bnb.reviewCount}条评价)
            </span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="price">
              <span className="price-unit">¥</span>{bnb.minPrice}
            </span>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}> /晚起</span>
          </div>
        </div>
      </div>
    </div>
  );
}
