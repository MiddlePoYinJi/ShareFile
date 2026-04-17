const utils = require('../../utils/index.js')
const menu = require('../../utils/menu.js')
const {
    session,encrypt,update,
    page,page2,add,deleteData,mlist
} = require("../../api/index")
Page({


    /**
     * 页面的初始数据
     */
    data: {
avatarurl:"",
recordListIndex:'i0',
// 聊天
recordList: [],
nowfid: 0,
nowfpic: '',
nowname: '',
nowtablename: '',
chatList: [],
chatForm: {
content: ''
},
chatTimer: null,
hasChatList: [
],
friendList: [],
mypic:wx.getStorageSync('avatarurl'),
passWorded:"",
newPassword:'',
confirmPassword:'',
nickname:'',
token: '',
backMenuList: "",
userInfo:{},
secondIndex: false,
baseURL: wx.getStorageSync('baseURL') + '/',
    },

    /**
     * 生命周期函数--监听页面加载
     */

onLoad(options) {
this.setData({
    nickname:  wx.getStorageSync('nickname'),
    avatarurl:wx.getStorageSync('avatarurl')
})
        this.getData()

},
    onShow() {
        this.onLoad()
        this.setData({
            nickname:  wx.getStorageSync('nickname'),
            avatarurl:wx.getStorageSync('avatarurl'),
    mypic:wx.getStorageSync('avatarurl')
        })
    },
    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {
    },

    async getFriendList() {
        let res = await page('chatfriend',{
            uid: getApp().globalData.userInfo.id
        })
        res.data.list.sort(function(a, b) {
            return (a.type - b.type)
        });
        let arr = []
        for (let x in res.data.list) {
            if (res.data.list[x].type != 2) {
                arr.push(res.data.list[x])
            }
        }
        this.setData({
            friendList: arr
        })
        this.selectComponent('#firendFrame').showFrame();
    },
    async confirmFriend(e) {
        const item = e.currentTarget.dataset.item;
        let _this = this.data;
        let _that = this;
        wx.showModal({
            title: '提示',
            content: '是否同意好友申请？',
            success: async function (obj) {
                if (obj.confirm) {
                    await add('chatfriend', {
                        uid: item.fid,
                        fid: _this.userInfo.id,
                        type: 1,
                        tablename: wx.getStorageSync("nowTable"),
                        name: wx.getStorageSync("nickname"),
                        picture: _this.mypic,
                    })
                    await add('chatfriend', {
                        fid: item.fid,
                        uid:  _this.userInfo.id,
                        type: 1,
                        tablename: item.tablename,
                        name: item.name,
                        picture: item.picture
                    })
                    await deleteData('chatfriend', [item.id])
                    _that.getFriendList()

                    wx.showToast({
                        title: '添加好友成功',
                        icon: 'none'
                    })
                }
            }
        })

    },
    cancelFirendFrame() {
        this.selectComponent('#firendFrame').hideFrame()
    },
    changeHasChat(){
        let table = wx.getStorageSync("nowTable")
        for(let x in this.data.hasChatList){
            if(this.data.hasChatList[x]==table){
                return true
            }
        }
        return false
    },
    async getRecordList(type=1) {
        let res = await page2('/chatfriend',{uid: this.data.userInfo.id, type: 2})
      let recordList=  res?.data?.list.map(v=>{
            if(v.content?.includes('file/')){
                v['isImg']=true
            }
            return v
        })
        this.setData({
            recordList
        })
        this.selectComponent('#recordListFrame').showFrame();
    },
    cancelMyChatShow(){
        this.getRecordList()
        clearTimeout(this.data.chatTimer)
        this.selectComponent('#myChatFrame').hideFrame();
    },
    async uploadSuccess() {
        let userInfo=getApp().globalData.userInfo
        clearTimeout(this.data.chatTimer)
        wx.chooseImage({
            count: 1,
            sizeType: ['compressed'],
            sourceType: ['album', 'camera'],
            success: async (res) => {
                let _this = this.data;
// 上传网络图片
                wx.uploadFile({
                    url: `${_this.baseURL}/file/upload`,
                    filePath: res.tempFilePaths[0],
                    name: 'file',
                    header: {
                        'Token': wx.getStorageSync('token')
                    },
                    success: async(uploadFileRes) => {
                        let _this=this.data;
                        let result = JSON.parse(uploadFileRes.data);
// result.file是上传成功为网络图片的名称
                        let res = await page('chatfriend', {
                            uid: userInfo.id,
                            fid: this.data.nowfid,
                        })
                        if(!res.data.list.length){
                            await page('chatfriend', {
                                uid: userInfo.id,
                                fid: this.data.nowfid,
                                name: wx.getStorageSync("nickname"),
                                picture: _this.mypic,
                                type: 2,
                                tablename:   wx.getStorageSync("nowTable")
                            }
                            )
                            await page('chatfriend', {
                                fid: userInfo.id,
                                uid: _this.fid,
                                name: wx.getStorageSync("nickname"),
                                picture: _this.mpic,
                                type: 2,
                                tablename: wx.getStorageSync("nowTable")
                            })

                        }
                        await add('chatmessage', {
                            uid: userInfo.id,
                            fid: _this.nowfid,
                            content: 'file/' + result.file,
                            format: 2
                        })
                        _this.chatForm = {
                            content: ''
                        }
                        this.getChatList()
                    }
                })


            }
        })


    },
    async getChatList() {
        let res=     await mlist('chatmessage',{
            page: 1,
            limit: 1000,
            uid: this.data.userInfo.id,
            fid: this.data.nowfid
        })
        this.setData({chatList: res?.data?.list.map(v=>{
                if(v.format==2){
                    v.content=  v.content.replace('upload','file')
                }
                return v
            })})
        setTimeout(() => {
            this.setData({
                recordListIndex:'i'+(this.data.chatList.length-1)
            })
        }, 0)
        this.setData({
            chatTimer:setTimeout(() => {
                this.getChatList()
            }, 5000)
        })


    },
    async chatClick(e) {
        const row = e.currentTarget.dataset.item;
        if (row.type == 0) {
            return
        }
        let obj={}
        obj['nowfid'] = row.fid;
        obj['nowfpic'] = row.picture;
        obj['nowname'] = row.name;
        obj['nowtablename'] = row.tablename;
        this.setData(obj)
        await this.getChatList()
        this.selectComponent('#myChatFrame').showFrame();
    },
    cancelrecordListFrame(){
        this.selectComponent('#recordListFrame').hideFrame();
    },

contentTap(e){
let chatForm=Object.assign(this.data.chatForm,{})
chatForm['content']=e.detail.value;
this.setData(chatForm)
},
    async addChat() {
        let userInfo=getApp().globalData.userInfo;
        clearTimeout(this.data.chatTimer)
        if(!this.data.chatForm.content){
            return
        }
        let res = await page('chatfriend', {
            uid: userInfo.id,
            fid: this.data.nowfid,
            type: 2
        })
        if(!res.data.list.length){
            await add('chatfriend', {
                uid: userInfo.id,
                fid: this.data.nowfid,
                name: this.data.nowname,
                picture: this.data.nowfpic,
                type: 2,
                tablename: 'yonghu'
            })
            await add('chatfriend', {
                fid: userInfo.id,
                uid:this.data.nowfid,
                name: wx.getStorageSync("nickname"),
                picture: this.data.mypic,
                type: 2,
                tablename: wx.getStorageSync("nowTable")
            })
        }
        await add('chatmessage', {
            fid: this.data.nowfid,
            uid:userInfo.id,
            content: this.data.chatForm.content,
            format: 1
        })

        this.setData({
            chatForm:{
                content: ''
            }
        })
        this.getChatList()
    },
    toDetail() {
        wx.navigateTo({
            url: '/pages/user-info/user-info',
        })
    },
    orderTap(e) {
        const name = e.currentTarget.dataset.name;
        wx.navigateTo({
            url: `/pages/shop-order/orders-list?name=${name}`,
        })
    },
 async   getData() {
     this.setData({
         token: wx.getStorageSync('token'),
     })
     if (!this.data.token) {
         return
     }
        let table = wx.getStorageSync("nowTable");
        const res = await session(table)
        const menus = menu.default.list()
        for (let x in menus) {
            if (menus[x].tableName == table) {
 let backMenulist= menus[x].backMenu ;
                 this.setData({
                    backMenuList:backMenulist
                })
                break
            }
        }
     res.data["touxiang"] = res?.data?.touxiang?.replace('upload', 'file')
        this.setData({
            userInfo:res.data
        })
        getApp().globalData.userInfo=res.data
    },
    userRecharge() {
        wx.removeStorageSync('payObject');
        wx.navigateTo({
            url: "/pages/shop-recharge/pay-confirm"
        })
    },
    menuTap(e) {
        const item = e.currentTarget.dataset.item;
        const index = e.currentTarget.dataset.index;
        const tableName = item.child[0].tableName
        if (item.menu == "论坛管理") {
            if (this.data.secondIndex == index) {
                this.setData({
                    secondIndex: -1
                })
                return false
            } else {
                this.setData({
                    secondIndex: index
                })
                
            }
        } else if (item.menu.includes("我的收藏")) {
                wx.navigateTo({
                    url: `/pages/${tableName}/${tableName}-list`,
                })
        }

        else {
            utils.menuTap(tableName)
        }
    },
    tologin(){
        wx.navigateTo({
            url: '/pages/login/login',
        })
    },
    optionsTap(e) {
        // 论坛管理
        const item = e.currentTarget.dataset.item;
        const tableName = item.tableName
        if (item.menu.includes("论坛交流")) {
            wx.navigateTo({
                url: `/pages/${tableName}/${tableName}-my`,
            })
        } else if (item.menu.includes("我的发布")) {
            wx.navigateTo({
                url: `/pages/${tableName}/${tableName}-add-or-update`,
            })

        }

    },
    cancelShow(){
        this.selectComponent('#bottomFrame').hideFrame();
    },
    uppdatePassword() {
        this.selectComponent('#bottomFrame').showFrame();
    },
   async  resetpasswordBtn(){

if (!this.data.passWorded){
    wx.showToast({
        title: '原密码不能为空',
        icon: 'none'
    })
return
}
if (!this.data.newPassword){
    wx.showToast({
        title: '新密码不能为空',
        icon: 'none'
    })
    return
}
if (!this.data.confirmPassword){
    wx.showToast({
        title: '确认密码不能为空',
        icon: 'none'
    })
    return
}
let password = ''
let table=   wx.getStorageSync("nowTable");
let userRes = await session(table);
if (table=='yonghu') {
password = userRes.data.yonghumima;
}
let newpassword = this.data.passWorded;
if(password != newpassword){
    wx.showToast({
        title: '原密码不正确',
        icon: 'none'
    })
    return
}
if (this.data.newPassword != this.data.confirmPassword){
    wx.showToast({
        title: '两次密码不一致',
        icon: 'none'
    })
    return
}
if (table == 'yonghu') {
}
if (table=='yonghu') {
getApp().globalData.userInfo.yonghumima = this.data.newPassword
}
       let userInfo=getApp().globalData.userInfo;
       await update(table,userInfo)
       wx.showToast({
           title: `修改密码成功,下次登录系统生效`,
           icon: 'none'
       })
       this.selectComponent('#bottomFrame').hideFrame();
     },
    onPageTap() {
        wx.navigateTo({
            url: "/pages/shop-recharge/vip-payconfirm"
        })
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