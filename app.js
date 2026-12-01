// app.js
// 开发环境：本地服务器地址
const BASE_URL = 'http://localhost:3000/api'

App({
  globalData: {
    userInfo: null,
    token: null,
    isLogin: false,
    isAgreed: false,
    isRealName: false,
    baseUrl: BASE_URL,
    // 分类配置
    categories: [
      { id: 'all', name: '全部', icon: 'all' },
      { id: 'study', name: '学习', icon: 'study' },
      { id: 'travel', name: '旅行', icon: 'travel' },
      { id: 'medical', name: '就医', icon: 'medical' },
      { id: 'sport', name: '运动', icon: 'sport' },
      { id: 'game', name: '游戏', icon: 'game' },
      { id: 'other', name: '其他', icon: 'other' }
    ],
    // 性别选项
    genderOptions: [
      { value: 0, label: '不限' },
      { value: 1, label: '仅限男生' },
      { value: 2, label: '仅限女生' }
    ],
    // 报名状态映射
    applyStatusMap: {
      0: { label: '等待确认', color: '#FF9500' },
      1: { label: '已通过', color: '#07C160' },
      2: { label: '已拒绝', color: '#FA5151' }
    }
  },

  onLaunch() {
    // 恢复登录状态
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    const isAgreed = wx.getStorageSync('isAgreed')

    if (token && userInfo) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
      this.globalData.isLogin = true
      this.globalData.isAgreed = !!isAgreed
    }
  },

  /** 封装的网络请求 */
  request(method, url, data = {}, showLoading = false) {
    const header = {
      'Content-Type': 'application/json'
    }
    if (this.globalData.token) {
      header['Authorization'] = `Bearer ${this.globalData.token}`
    }

    if (showLoading) {
      wx.showLoading({ title: '加载中...', mask: true })
    }

    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.baseUrl + url,
        method,
        data,
        header,
        success: (res) => {
          if (res.statusCode === 200) {
            if (res.data.code === 0) {
              resolve(res.data.data)
            } else if (res.data.code === 401) {
              this.logout()
              reject(new Error('登录已过期'))
            } else {
              wx.showToast({ title: res.data.msg || '请求失败', icon: 'none' })
              reject(new Error(res.data.msg))
            }
          } else {
            reject(new Error(`请求失败: ${res.statusCode}`))
          }
        },
        fail: (err) => {
          wx.showToast({ title: '网络异常', icon: 'none' })
          reject(err)
        },
        complete: () => {
          if (showLoading) {
            wx.hideLoading()
          }
        }
      })
    })
  },

  get(url, data, showLoading) {
    return this.request('GET', url, data, showLoading)
  },

  post(url, data, showLoading) {
    return this.request('POST', url, data, showLoading)
  },

  put(url, data, showLoading) {
    return this.request('PUT', url, data, showLoading)
  },

  del(url, data, showLoading) {
    return this.request('DELETE', url, data, showLoading)
  },

  /** 检查登录状态 */
  checkLogin() {
    if (!this.globalData.isLogin) {
      wx.navigateTo({ url: '/pages/login/login' })
      return false
    }
    return true
  },

  /** 检查实名认证 */
  checkRealName() {
    if (!this.globalData.isRealName) {
      wx.navigateTo({ url: '/pages/auth/auth' })
      return false
    }
    return true
  },

  /** 登录 */
  login(token, userInfo) {
    this.globalData.token = token
    this.globalData.userInfo = userInfo
    this.globalData.isLogin = true
    wx.setStorageSync('token', token)
    wx.setStorageSync('userInfo', userInfo)
  },

  /** 退出登录 */
  logout() {
    this.globalData.token = null
    this.globalData.userInfo = null
    this.globalData.isLogin = false
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
    wx.reLaunch({ url: '/pages/login/login' })
  },

  /** 同意协议 */
  agreeProtocol() {
    this.globalData.isAgreed = true
    wx.setStorageSync('isAgreed', true)
  }
})
