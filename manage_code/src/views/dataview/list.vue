<template>
  <div class="dataview-container">
    <el-card shadow="hover" class="dataview-card">
      <template #header>
        <div class="card-header">
          <span>数据可视化</span>
          <el-button type="primary" size="small" @click="refreshData" :loading="loading">
            <i class="iconfont icon-shuaxin1"></i>
            刷新数据
          </el-button>
        </div>
      </template>
      
      <!-- 图表选项卡 -->
      <el-tabs v-model="activeTab" type="border-card" class="chart-tabs">
        <!-- 商品价格分布 -->
        <el-tab-pane label="商品价格分布" name="priceDist">
          <div class="chart-container" v-loading="loading">
            <div ref="priceChartRef" class="chart"></div>
          </div>
        </el-tab-pane>
        
        <!-- 用户数据统计 -->
        <el-tab-pane label="用户数据统计" name="userData">
          <div class="chart-container" v-loading="loading">
            <div ref="userChartRef" class="chart"></div>
          </div>
        </el-tab-pane>
        
        <!-- 价格分析趋势 -->
        <el-tab-pane label="价格分析趋势" name="priceTrend">
          <div class="chart-container" v-loading="loading">
            <div ref="trendChartRef" class="chart"></div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, getCurrentInstance } from 'vue'
import * as echarts from 'echarts'

// 获取全局上下文
const context = getCurrentInstance()?.appContext.config.globalProperties;

// 选项卡状态
const activeTab = ref('priceDist')

// 图表容器引用
const priceChartRef = ref(null)
const userChartRef = ref(null)
const trendChartRef = ref(null)

// 图表实例
let priceChart = null
let userChart = null
let trendChart = null

// 数据状态
const loading = ref(false)
const ershouwupinData = ref([])
const yonghuData = ref([])
const ordersData = ref([])

// 数据获取函数
const fetchErshouwupinData = () => {
  return new Promise((resolve, reject) => {
    context?.$http({
      url: 'ershouwupin/page',
      method: 'get',
      params: {
        page: 1,
        limit: 1000,
        sort: 'id',
        order: 'desc'
      }
    }).then(res => {
      resolve(res.data.data.list || [])
    }).catch(err => {
      reject(err)
    })
  })
}

const fetchYonghuData = () => {
  return new Promise((resolve, reject) => {
    context?.$http({
      url: 'yonghu/page',
      method: 'get',
      params: {
        page: 1,
        limit: 1000,
        sort: 'id',
        order: 'desc'
      }
    }).then(res => {
      resolve(res.data.data.list || [])
    }).catch(err => {
      reject(err)
    })
  })
}

const fetchOrdersData = () => {
  return new Promise((resolve, reject) => {
    context?.$http({
      url: 'orders/page',
      method: 'get',
      params: {
        page: 1,
        limit: 1000,
        sort: 'id',
        order: 'desc'
      }
    }).then(res => {
      resolve(res.data.data.list || [])
    }).catch(err => {
      reject(err)
    })
  })
}

// 刷新数据
const refreshData = async () => {
  loading.value = true
  try {
    // 并行获取数据
    const [ershouwupin, yonghu, orders] = await Promise.all([
      fetchErshouwupinData(),
      fetchYonghuData(),
      fetchOrdersData()
    ])
    
    ershouwupinData.value = ershouwupin
    yonghuData.value = yonghu
    ordersData.value = orders
    
    // 更新图表
    updateCharts()
  } catch (err) {
    context?.$toolUtil.message('数据获取失败', 'error')
  } finally {
    loading.value = false
  }
}

// 统计商品价格分布
const getPriceDistribution = () => {
  const data = ershouwupinData.value
  const priceRanges = {
    '0-50元': 0,
    '50-100元': 0,
    '100-200元': 0,
    '200-500元': 0,
    '500元以上': 0
  }
  
  data.forEach(item => {
    const price = parseFloat(item.price) || 0
    if (price < 50) {
      priceRanges['0-50元']++
    } else if (price < 100) {
      priceRanges['50-100元']++
    } else if (price < 200) {
      priceRanges['100-200元']++
    } else if (price < 500) {
      priceRanges['200-500元']++
    } else {
      priceRanges['500元以上']++
    }
  })
  
  return Object.entries(priceRanges).map(([name, value]) => ({
    name,
    value
  }))
}

// 统计用户注册趋势
const getUserRegisterTrend = () => {
  const data = yonghuData.value
  const monthlyStats = {}
  
  // 初始化最近6个月
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthKey = `${month.getMonth() + 1}月`
    monthlyStats[monthKey] = 0
  }
  
  // 统计每月注册用户数
  data.forEach(item => {
    if (item.addtime) {
      const addTime = new Date(item.addtime)
      const monthKey = `${addTime.getMonth() + 1}月`
      if (monthlyStats[monthKey] !== undefined) {
        monthlyStats[monthKey]++
      }
    }
  })
  
  return {
    months: Object.keys(monthlyStats),
    counts: Object.values(monthlyStats)
  }
}

// 统计商品价格趋势
const getPriceTrend = () => {
  const data = ordersData.value
  const monthlyStats = {}
  
  // 初始化最近6个月
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthKey = `${month.getMonth() + 1}月`
    monthlyStats[monthKey] = { sum: 0, count: 0 }
  }
  
  // 统计每月平均价格
  data.forEach(item => {
    if (item.addtime && item.total) {
      const addTime = new Date(item.addtime)
      const monthKey = `${addTime.getMonth() + 1}月`
      if (monthlyStats[monthKey] !== undefined) {
        monthlyStats[monthKey].sum += parseFloat(item.total) || 0
        monthlyStats[monthKey].count++
      }
    }
  })
  
  return {
    months: Object.keys(monthlyStats),
    prices: Object.values(monthlyStats).map(item => {
      return item.count > 0 ? Math.round(item.sum / item.count) : 0
    })
  }
}

// 初始化商品价格分布图表
const initPriceChart = () => {
  if (priceChartRef.value) {
    priceChart = echarts.init(priceChartRef.value)
    updatePriceChart()
  }
}

// 更新商品价格分布图表
const updatePriceChart = () => {
  if (priceChart) {
    const priceData = getPriceDistribution()
    const option = {
      title: {
        text: '二手商品价格分布',
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c}件 ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '价格区间',
          type: 'pie',
          radius: '50%',
          data: priceData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    }
    priceChart.setOption(option)
  }
}

// 初始化用户数据统计图表
const initUserChart = () => {
  if (userChartRef.value) {
    userChart = echarts.init(userChartRef.value)
    updateUserChart()
  }
}

// 更新用户数据统计图表
const updateUserChart = () => {
  if (userChart) {
    const userTrend = getUserRegisterTrend()
    const option = {
      title: {
        text: '用户注册统计',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: userTrend.months
      },
      yAxis: {
        type: 'value',
        name: '注册人数'
      },
      series: [
        {
          name: '注册人数',
          data: userTrend.counts,
          type: 'bar',
          showBackground: true,
          backgroundStyle: {
            color: 'rgba(180, 180, 180, 0.2)'
          }
        }
      ]
    }
    userChart.setOption(option)
  }
}

// 初始化价格分析趋势图表
const initTrendChart = () => {
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
    updateTrendChart()
  }
}

// 更新价格分析趋势图表
const updateTrendChart = () => {
  if (trendChart) {
    const priceTrend = getPriceTrend()
    const option = {
      title: {
        text: '商品价格走势',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        formatter: '{b}: {c}元'
      },
      xAxis: {
        type: 'category',
        data: priceTrend.months
      },
      yAxis: {
        type: 'value',
        name: '平均价格（元）'
      },
      series: [
        {
          name: '平均价格',
          data: priceTrend.prices,
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#5470c6'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0, color: 'rgba(84, 112, 198, 0.3)'
              }, {
                offset: 1, color: 'rgba(84, 112, 198, 0.1)'
              }]
            }
          }
        }
      ]
    }
    trendChart.setOption(option)
  }
}

// 初始化所有图表
const initCharts = () => {
  initPriceChart()
  initUserChart()
  initTrendChart()
}

// 更新所有图表
const updateCharts = () => {
  updatePriceChart()
  updateUserChart()
  updateTrendChart()
}



// 监听窗口大小变化，调整图表大小
const handleResize = () => {
  priceChart && priceChart.resize()
  userChart && userChart.resize()
  trendChart && trendChart.resize()
}

// 生命周期钩子
onMounted(() => {
  initCharts()
  refreshData()
  window.addEventListener('resize', handleResize)
  
  // 定时刷新数据，每5分钟一次
  const intervalId = setInterval(() => {
    refreshData()
  }, 5 * 60 * 1000)
  
  // 组件销毁时清除定时器
  return () => {
    clearInterval(intervalId)
    window.removeEventListener('resize', handleResize)
  }
})

// 监听选项卡切换，确保图表已初始化
watch(activeTab, (newTab) => {
  // 延迟执行，确保DOM已更新
  setTimeout(() => {
    if (newTab === 'priceDist' && priceChart) {
      priceChart.resize()
    } else if (newTab === 'userData' && userChart) {
      userChart.resize()
    } else if (newTab === 'priceTrend' && trendChart) {
      trendChart.resize()
    }
  }, 0)
})
</script>

<style scoped>
.dataview-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 120px);
}

.dataview-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-tabs {
  margin-top: 20px;
}

.chart-container {
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
  margin-top: 10px;
}

.chart {
  width: 100%;
  height: 400px;
}
</style>