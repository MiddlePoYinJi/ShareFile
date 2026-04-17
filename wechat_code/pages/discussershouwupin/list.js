const {
deleteData,
page,
list,
newsData,
option,
} = require("../../api/index.js")
const utils = require("../../utils/index.js")
Page({
/**
* 页面的初始数据
*/
data: {

	sortType:'',
	sortOrder:'',
        questList: [],
    pageNum: 1,
pageSize: 12,
    total: 0,
    flag: true, // 防抖开关 防止用户不停的下拉


popopShow:false,

showToTopButton: true,
onPageScrollTop: 0, // 存储滚动距离的变量
goodsListData: [],
activeIndex: 0,
allData: [],
deleteShow: false,
className:"",
name:"",
addAuth:"",
delAuth: "",
editAuth:"" ,
userid:"",
baseURL: wx.getStorageSync('baseURL') + "/",
isAuthStatus:false
},

/**
* 生命周期函数--监听页面加载
*/
async onLoad(options) {
this.setData({
        isAuthStatus: wx.getStorageSync('isAuth'),
        userid:wx.getStorageSync('userid')
})
if(options?.userid) {
this.setData({
    userid:options.userid
})

}
const currentPageUrl = this.getCurrentPageUrl();
if(getApp().globalData.name!=null){
this.setData({
    name: getApp().globalData.name
})
getApp().globalData.name=null
this.searhandler()
}


},

onShow() {
this.setData({
sortType:""
})
// 获取当前页面栈
const pages = getCurrentPages();
// 获取当前页面对象
const currentPage = pages[pages.length - 1];
// 获取当前页面的显示报告对象
let displayReporter = currentPage.__displayReporter;
if (getApp().globalData.name == null) {
    this.setData({
        name: null
    })
    this.setData({
        isAuthStatus: wx.getStorageSync('isAuth')
    })
    }
const currentPageUrl = this.getCurrentPageUrl();
if(getApp().globalData.name){
    this.setData({
        name: getApp().globalData.name
    })
    getApp().globalData.name=null
    this.searhandler()
}
this.setData({pageNum:1,goodsListData:[]})
this.getData()
},
/**
* 生命周期函数--监听页面初次渲染完成
*/
onPageShow() {
// 页面显示时执行的操作
},
sortClick (e){
  const type=  e.currentTarget.dataset.info;
	if(this.data.sortType==type && this.data.sortOrder=='asc'){
        this.setData({sortType:''})

	}else if(this.data.sortType==type && this.data.sortOrder=='desc'){
		 this.setData({sortOrder:'asc'})
	}else{
		this.setData({sortType:type,sortOrder:'desc'})
	}
	this.search()
},



screenReset(){
    let obj={}

//content
obj["content"]=""
    this.setData(obj)

},



async   search(){
const nowTable=wx.getStorageSync('nowTable')
let searchForm = {
page: 1,
limit: 999
}


if(this.data.sortType){
searchForm['sort'] = this.data.sortType;
searchForm['order'] = this.data.sortOrder;
}
if(this.data.nickname){
    searchForm['nickname'] = '%' + this.data.nickname + '%'
}
if(this.data.content){
    searchForm['content'] = '%' + this.data.content + '%'
}

let user = wx.getStorageSync("userid")?wx.getStorageSync('userSession'):{};
let res = {};
if( this.data.isAuthStatus) {
   
res = await page(`discussershouwupin`, searchForm);
} else {
res = await list(`discussershouwupin`, searchForm);
}


let goodsListData
// 如果是第一页数据置空
 if ( this.data.pageNum == 1) {
     goodsListData = []
 };
    goodsListData=res.data.list.map(item=>{
        return item
    })


this.setData({
goodsListData: goodsListData,
popopShow:false
})

},
/**
* 生命周期函数--监听页面显示
*/
getCurrentPageUrl() {
const pages = getCurrentPages();
const currentPage = pages[pages.length - 1];
const currentPageUrl = `/${currentPage.route}`;
return currentPageUrl;
},
async  handleTabClick(e) {
        let params={
        }
        const nowTable=  wx.getStorageSync('nowTable')
},
    async searhandler(){
        let token = wx.getStorageSync('token')
        if (!token) {
            return
        }
        const allData=this.data.allData

        let goodsListData

        if(this.data.name==''){
            goodsListData=allData
        }else{
            goodsListData = allData.filter(item => item[targetName].includes(this.data.name));

        }

        this.setData({
            goodsListData  : goodsListData        })



    },
screenBoxShow() {
this.setData({
    popopShow: true
})
},
addTap() {
getApp().globalData.detailId=null
wx.navigateTo({
url: `/pages/discussershouwupin/update-and-add`
})
if(this.data.isAuthStatus) {
setTimeout(function () {
    wx.setStorageSync('isAuth', true)
}, 1000)
}
},
searchListHandler(e) {
this.setData({
goodsListData: e.detail.data
})
},
onPageScroll(e) {
if (e.scrollTop >= 225) {
this.setData({
    showToTopButton: true
});
}

},
backToTop() {
wx.pageScrollTo({
scrollTop: 0, // 返回顶部的位置
duration: 1000, // 滚动动画的时长，单位为 ms
});
// 返回顶部时隐藏按钮

},
deleteBtn(e) {
wx.showModal({
title: '提示',
content: '确认删除？',
complete: async (res) => {
    if (res.cancel) {}
    if (res.confirm) {
        const id = e.currentTarget.dataset.id;
        const res = await deleteData("discussershouwupin",[id])
        console.log(res);
        if (res.code == 0) {
            this.onShow()
        }
    }
}
})
},
editBtn(e) {
const item = e.currentTarget.dataset.item;
if(item?.id){
getApp().globalData.detailList =item;
getApp().globalData.detailId=item.id;
wx.navigateTo({
url: `/pages/discussershouwupin/update-and-add?id=${item.id}&isAuth=${this.data.isAuthStatus}`
})
if(this.data.isAuthStatus) {
setTimeout(function () {
wx.setStorageSync('isAuth', true)
}, 1000)
}
}
},
async detailBtn(e) {
const item = e.currentTarget.dataset.item;
if(item?.id){
getApp().globalData.detailId = item.id;
getApp().globalData.detailList =item
wx.navigateTo({
url: `/pages/discussershouwupin/detail?isAuth=${this.data.isAuthStatus}`
})
if(this.data.isAuthStatus) {
setTimeout(function () {
wx.setStorageSync('isAuth', true)
}, 1000)
}
    }

},
     /**
      * 页面上拉触底事件的处理函数
      */
onReachBottom() {
         if (this.data.flag) {
             this.setData({
                 flag: false
             })
             this.getData(); // 疯狂的请求的方法
         }
     },
async getData() {
    const obj={
        page: this.data.pageNum,
        limit: this.data.pageSize,
            }
const nowTable=wx.getStorageSync('nowTable')
const userId= getApp().globalData.userInfo.id
let isAuthObj={}
if(this.data.isAuthStatus){
//111 discussershouwupin Discussershouwupin discussershouwupin ${pathname}
console.log('Discussershouwupin  discussershouwupin')
isAuthObj['addAuth']   = utils.isAuth("discussershouwupin", "新增")
isAuthObj['delAuth']  = utils.isAuth("discussershouwupin", "删除")
isAuthObj['editAuth']   =utils.isAuth("discussershouwupin", "修改")
}else{
isAuthObj['addAuth']   = utils.isAuthFront("discussershouwupin", "新增")
isAuthObj['delAuth']  = utils.isAuthFront("discussershouwupin", "删除")
isAuthObj['editAuth']   =utils.isAuthFront("discussershouwupin", "修改")
}
//前后台权限判断
this.setData(isAuthObj)



let resList
var that = this
obj['page']=this.data.pageNum;
obj['limit']=this.data.pageSize;
let user = wx.getStorageSync("userid")?wx.getStorageSync('userSession'):{};
    if(this.data.isAuthStatus){

        resList = await page("discussershouwupin",obj)
    }else{
         resList= await list("discussershouwupin",obj)
    }

    if(resList.code==0){
    let mylist = this.data.goodsListData;

        //先处理成你想要的数据 下面再去赋值

          let    resData =  resList.data.list.map(item => {
return item;
});
        if (that.data.pageNum == 1) {
            mylist = []
        }

        // 新旧数据合并到一起
        let resultdata
        if(resList.data.list.length>0){
      resultdata = this.data.goodsListData.concat(resData)
        }
        if (this.data.pageNum<resList.data.totalPage ){
            that.setData({
                pageNum:obj.page+ 1,
                flag:true
            })
        } else {
            that.setData({
                flag:false
            })
        }
        that.setData({
            goodsListData:  resultdata ,
            questList: mylist,
            total: resList.total,
            allData: mylist
        })
        
    }






// 商品名称
if (getApp().globalData.name != null) {
this.setData({
goodsListData:  getApp().globalData.goodsList ,
})
getApp().globalData.name = null
console.log('页面重新加载');
}

},
/**
* 生命周期函数--监听页面隐藏
*/
onHide() {
    wx.removeStorageSync('isAuth');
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
* 用户点击右上角分享
*/
onShareAppMessage() {

}
})
