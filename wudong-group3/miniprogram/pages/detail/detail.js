const { request } = require('../../utils/request');

Page({
  data: {
    bnb: null,
    roomTypes: [],
    checkInInfo: null,
    reviews: [],
    favorited: false,
    loading: true,
  },

  onLoad(options) {
    if (options.id) {
      this.fetchDetail(options.id);
    }
  },

  async fetchDetail(id) {
    this.setData({ loading: true });
    try {
      const res = await request('/api/bnb/detail/' + id);
      if (res.code === 200) {
        const bnb = res.data;
        this.setData({
          bnb,
          roomTypes: bnb.roomTypes || [],
          checkInInfo: bnb.checkInInfo || null,
        });

        // 获取评价
        try {
          const reviewRes = await request('/api/review/list/' + id, 'GET', { bnbId: id });
          if (reviewRes.code === 200) {
            this.setData({ reviews: reviewRes.data.list || [] });
          }
        } catch (e) {}
      }
    } catch (err) {
      console.error('获取详情失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  async toggleFavorite() {
    try {
      const res = await request('/api/favorite/toggle', 'POST', {
        bnbId: this.data.bnb.id,
      });
      if (res.code === 200) {
        this.setData({ favorited: res.data.favorited });
        wx.showToast({ title: res.data.favorited ? '已收藏' : '已取消收藏', icon: 'none' });
      }
    } catch (err) {
      console.error('收藏操作失败', err);
    }
  },

  goBooking(e) {
    const roomTypeId = e.currentTarget.dataset.roomid;
    if (!roomTypeId) {
      wx.showToast({ title: '暂无可预订的房型', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/booking/booking?roomTypeId=' + roomTypeId });
  },

  renderStars(rating) {
    const full = Math.floor(rating);
    const empty = 5 - full;
    return '★'.repeat(full) + '☆'.repeat(empty);
  }
});
