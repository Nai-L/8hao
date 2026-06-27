const { request } = require('../../utils/request');

Page({
  data: {
    bnbList: [],
    loading: false,
    page: 1,
    pageSize: 10,
    total: 0,
    keyword: '',
    checkinDate: '',
    checkoutDate: '',
    sortBy: 'rating',
    styleTag: '',
    hasMore: true,
  },

  onLoad() {
    this.fetchList();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true });
    this.fetchList();
    wx.stopPullDownRefresh();
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 });
      this.fetchList(true);
    }
  },

  async fetchList(append = false) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    try {
      const params = {
        page: this.data.page,
        pageSize: this.data.pageSize,
        sortBy: this.data.sortBy,
      };
      if (this.data.keyword) params.keyword = this.data.keyword;
      if (this.data.checkinDate) params.checkinDate = this.data.checkinDate;
      if (this.data.checkoutDate) params.checkoutDate = this.data.checkoutDate;
      if (this.data.styleTag) params.styleTag = this.data.styleTag;

      const res = await request('/api/bnb/list', 'GET', params);

      if (append) {
        this.setData({
          bnbList: [...this.data.bnbList, ...res.data.list],
          total: res.data.total,
          hasMore: this.data.bnbList.length + res.data.list.length < res.data.total,
        });
      } else {
        this.setData({
          bnbList: res.data.list,
          total: res.data.total,
          hasMore: res.data.list.length < res.data.total,
        });
      }
    } catch (err) {
      console.error('获取民宿列表失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch() {
    this.setData({ page: 1, hasMore: true });
    this.fetchList();
  },

  onCheckinChange(e) {
    this.setData({ checkinDate: e.detail.value });
  },

  onCheckoutChange(e) {
    this.setData({ checkoutDate: e.detail.value });
  },

  onSortChange(e) {
    this.setData({ sortBy: e.detail.value, page: 1, hasMore: true });
    this.fetchList();
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id });
  },

  renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);
    return '★'.repeat(full) + (half ? '☆' : '') + '☆'.repeat(empty);
  }
});
