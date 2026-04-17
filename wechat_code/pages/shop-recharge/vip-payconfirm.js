const {
    update,session
} = require('../../api/index.js')
Page({

    /**
     * 页面的初始数据
     */
    data: {
        defaultSel: '',
        userInfo:'',
        list: [{
            value: "1",
            label: "微信付款",
            color:"#07c160",
            url:"http://clfile.zggen.cn/20250306/4f9fbfeb5bab4827b52cb43644c75ec0.png"
        }, {
            value: "2",
            label: "支付宝付款",
            color:"#1678ff",
            url:"http://clfile.zggen.cn/20250306/ea9a09e6ec4a48b8968de39f9d672b68.png"
        }, {
            value: "3",
            label: "建设银行",
            color:"#003a90",
            url:"http://clfile.zggen.cn/20250306/ce23e4178cf24c998530dfe54ee777c9.png"
        }, {
            value: "4",
            label: "农业银行",
            color:"#008566",
            url:"http://clfile.zggen.cn/20250306/98aabb04374a46ff8a947b329d746cac.png"
        }, {
            value: "5",
            label: "中国银行",
            color:"#e60012",
            url:"http://clfile.zggen.cn/20250306/bef2c1788cec41a18b017b4b5d45e3af.png"
        }, {
            value: "6",
            label: "交通银行",
            color:"#003a90",
            url:"http://clfile.zggen.cn/20250306/84bad000878e441783becc4963db1ef9.png"
        }
        ]
    },

    /**
     * 生命周期函数--监听页面加载
     */
    async onLoad(options) {
        let table = wx.getStorageSync("nowTable");
        const userInfoRes = await session(table)
        if (userInfoRes.code == 0) {
            this.setData({
                userInfo: userInfoRes.data
            })
        }
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {

    },
    payTap(e) {
        this.setData({
            defaultSel: e.detail.value
        })

    },
    onPageTap(e) {
        wx.showModal({
            title: '提示',
            content: '是否充值会员',
            complete:async (res) => {


                if (res.confirm) {
                    const userInfo=  this.data.userInfo
                    if(userInfo.vip=='是'){
                        wx.showToast({
                            title: '您已是我们的尊贵会员',
                            icon:'none'
                        })
                        return
                    }
                    userInfo.vip='是'
                    let table = wx.getStorageSync("nowTable");
                    let res = await update(table,userInfo)
                    wx.setStorageSync("vip", "是");
                    if(res.code==0){
                        wx.navigateTo({
                            url: './vip-paysuccess',
                        })
                    }

                }
            }
        })

    },
    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {

    }
})