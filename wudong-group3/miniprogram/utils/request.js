const BASE_URL = 'http://localhost:3000';

/**
 * 统一请求封装
 * @param {string} url - 接口路径，如 /api/bnb/list
 * @param {string} method - GET | POST | PUT | DELETE
 * @param {object} data - 请求参数
 * @returns {Promise}
 */
function request(url, method = 'GET', data = {}) {
  const app = getApp();
  const header = {
    'Content-Type': 'application/json',
  };

  if (app.globalData.token) {
    header['Authorization'] = 'Bearer ' + app.globalData.token;
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + url,
      method,
      data,
      header,
      success(res) {
        if (res.statusCode === 200) {
          if (res.data.code === 200) {
            resolve(res.data);
          } else {
            wx.showToast({ title: res.data.message || '请求失败', icon: 'none' });
            reject(res.data);
          }
        } else if (res.statusCode === 401) {
          wx.showToast({ title: '请先登录', icon: 'none' });
          reject(res.data);
        } else {
          wx.showToast({ title: '服务器错误', icon: 'none' });
          reject(res.data);
        }
      },
      fail(err) {
        wx.showToast({ title: '网络异常，请检查网络', icon: 'none' });
        reject(err);
      }
    });
  });
}

module.exports = { request };
