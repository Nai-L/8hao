App({
  onLaunch() {
    console.log('🏠 乌东文旅民宿预订小程序启动');
  },
  globalData: {
    baseURL: 'http://localhost:3000',
    userInfo: null,
    token: null,
  }
});
