import axios from 'axios';

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const { data } = response;
    if (data.code !== 200) {
      console.error(`[API Error] ${data.message}`);
    }
    return data;
  },
  (error) => {
    console.error('[Network Error]', error.message);
    return Promise.reject(error);
  }
);

export default request;
