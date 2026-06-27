export default {
  koa: {
    port: 3000,
    globalPrefix: '/api',
  },
  typeorm: {
    dataSource: {
      default: {
        type: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'wudong_group3',
        synchronize: false,
        logging: true,
        entities: ['**/entity/*.ts'],
        timezone: '+08:00',
      },
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'wudong-group3-jwt-secret-key-2026',
    expiresIn: '7d',
  },
};
