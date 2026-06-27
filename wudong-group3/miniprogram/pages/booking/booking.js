const { request } = require('../../utils/request');

Page({
  data: {
    roomTypeId: null,
    roomType: null,
    bnb: null,
    loading: true,
    submitting: false,

    checkinDate: '',
    checkoutDate: '',
    guestName: '',
    guestPhone: '',
    guestCount: 2,
    roomCount: 1,
    remark: '',
    nights: 0,
    totalPrice: 0,
  },

  onLoad(options) {
    if (options.roomTypeId) {
      this.setData({ roomTypeId: options.roomTypeId });
      this.fetchRoomType(options.roomTypeId);
    } else {
      this.setData({ loading: false });
      wx.showToast({ title: '缺少房型信息', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  async fetchRoomType(id) {
    this.setData({ loading: true });
    try {
      console.log('fetchRoomType id:', id);
      const res = await request('/api/room-type/detail/' + id);
      console.log('fetchRoomType res:', res);
      if (res.code === 200) {
        this.setData({ roomType: res.data });
        // 获取民宿信息
        const bnbRes = await request('/api/bnb/detail/' + res.data.bnbId);
        console.log('bnbRes:', bnbRes);
        if (bnbRes.code === 200) {
          this.setData({ bnb: bnbRes.data });
        }
      }
    } catch (err) {
      console.error('获取房型信息失败', err);
      wx.showToast({ title: '加载失败：' + (err.message || '未知错误'), icon: 'none', duration: 3000 });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 把 2026-7-2 补零为 2026-07-02
  padDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    return parts.map(p => p.length === 1 ? '0' + p : p).join('-');
  },

  onCheckinChange(e) {
    const val = this.padDate(e.detail.value);
    this.setData({ checkinDate: val });
    this.calcPrice(val, this.data.checkoutDate);
  },

  onCheckoutChange(e) {
    const val = this.padDate(e.detail.value);
    this.setData({ checkoutDate: val });
    this.calcPrice(this.data.checkinDate, val);
  },

  calcPrice(checkin, checkout) {
    if (checkin && checkout) {
      const ci = new Date(checkin);
      const co = new Date(checkout);
      if (co > ci) {
        const nights = Math.round((co.getTime() - ci.getTime()) / 86400000);
        const basePrice = parseFloat(this.data.roomType?.basePrice) || 0;
        this.setData({
          nights,
          totalPrice: basePrice * nights * this.data.roomCount,
        });
      }
    }
  },

  onGuestNameInput(e) {
    this.setData({ guestName: e.detail.value });
  },

  onGuestPhoneInput(e) {
    this.setData({ guestPhone: e.detail.value });
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  onGuestCountChange(e) {
    this.setData({ guestCount: parseInt(e.detail.value) });
  },

  onRoomCountChange(e) {
    const roomCount = parseInt(e.detail.value);
    this.setData({ roomCount });
    if (this.data.nights > 0) {
      this.setData({
        totalPrice: this.data.roomType.basePrice * this.data.nights * roomCount,
      });
    }
  },

  onCancel() {
    wx.navigateBack();
  },

  async handleSubmit() {
    const { checkinDate, checkoutDate, guestName, guestPhone, guestCount, roomCount, remark, bnb, roomTypeId } = this.data;

    if (!checkinDate || !checkoutDate || !guestName || !guestPhone) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(guestPhone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    const postData = {
      bnbId: bnb.id,
      roomTypeId: parseInt(roomTypeId),
      checkinDate,
      checkoutDate,
      guestName,
      guestPhone,
      guestCount,
      roomCount,
      remark,
    };
    console.log('提交预订数据:', JSON.stringify(postData));

    this.setData({ submitting: true });
    try {
      const res = await request('/api/booking-order/create', 'POST', postData);
      console.log('预订响应:', JSON.stringify(res));

      if (res.code === 200) {
        wx.showToast({ title: '预订成功！', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({ title: res.message || '预订失败', icon: 'none' });
      }
    } catch (err) {
      console.error('预订异常:', JSON.stringify(err));
      wx.showToast({ title: '预订失败', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
