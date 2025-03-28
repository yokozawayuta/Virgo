;(function () {
  $(function () {
    let DEFAULT_SERIES_SHOW_CNT, getAttr
    if (window.nintApp == null) {
      window.nintApp = {}
    }
    window.nintApp.charts = {}
    DEFAULT_SERIES_SHOW_CNT = 10
    Highcharts.createElement(
      'link',
      {
        href: '/v/report/css/noto_sans_400_700.css',
        rel: 'stylesheet',
        type: 'text/css'
      },
      null,
      document.getElementsByTagName('head')[0]
    )
    Highcharts.theme = {
      colors: [],
      chart: {
        type: 'spline',
        spacingLeft: 0,
        spacingRight: 0,
        spacingTop: 0,
        backgroundColor: null,
        style: {
          fontFamily: 'Noto Sans, sans-serif'
        },
        selectionMarkerFill: 'rgba(100,0,0,100)'
      },
      title: {
        style: {
          fontSize: '16px',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        },
        y: 15
      },
      tooltip: {
        shared: true,
        animation: true,
        borderWidth: 0,
        borderRadius: 10,
        backgroundColor: 'rgba(243,243,240,0.8)',
        shadow: false,
        hideDelay: 100,
        useHTML: true,
        headerFormat: '<b>{point.key}</b><dl class="dl-horizontal">',
        pointFormat:
          '<dt style="color: {series.color}; text-align: left;">{series.name}: </dt><dd style="text-align: right"><b>{point.y}</b></dd>',
        footerFormat: '</dl>',
        legend: {
          itemStyle: {
            fontWeight: 'bold',
            fontSize: '12px'
          }
        }
      },
      xAxis: {
        gridLineWidth: 0,
        gridLineDashStyle: 'dot',
        gridLineColor: '#e1e1e1',
        labels: {
          style: {
            fontSize: '12px'
          }
        }
      },
      yAxis: {
        gridLineWidth: 0.5,
        gridLineColor: '#e1e1e1',
        minorGridLineWidth: 0.5,
        minorTickInterval: 'auto',
        minorGridLineColor: '#eee',
        minorGridLineDashStyle: 'ShortDash',
        title: {
          style: {
            textTransform: 'uppercase'
          }
        },
        labels: {
          style: {
            fontSize: '12px'
          }
        }
      },
      plotOptions: {
        candlestick: {
          lineColor: '#404040'
        },
        line: {
          dataLabels: {
            enabled: false
          }
        },
        spline: {
          marker: {
            radius: 2
          }
        },
        area: {
          stacking: 'percent',
          marker: {
            radius: 2
          },
          lineWidth: 1,
          states: {
            hover: {
              lineWidth: 2
            }
          },
          threshold: null
        },
        areaspline: {
          fillOpacity: 0.2
        }
      },
      background2: '#F0F0EA',
      credits: {
        enabled: false
      }
    }
    Highcharts.setOptions(Highcharts.theme)
    getAttr = function (pre_targetId, pre_chartType, pre_data, pre_colors) {
      let attr, attr_extend
      attr = {
        colors: pre_colors,
        title: {
          text: pre_data.title
        },
        xAxis: {
          title: {
            text: pre_data.xTitle
          },
          categories: pre_data.categories
        },
        yAxis: {
          title: {
            text: pre_data.yTitle
          }
        },
        tooltip: {
          valueSuffix: pre_data.valueSuffix
        },
        series: pre_data.series
      }
      attr_extend = {}
      switch (pre_chartType) {
        case 'spline':
          attr_extend = {
            chart: {
              type: 'spline'
            }
          }
          break
        case 'spline_single':
          attr_extend = {
            chart: {
              type: 'spline'
            },
            tooltip: {
              shared: false,
              formatter: function () {
                const numStr = fmoney(this.y, 0)
                if (sortType == 0) {
                  var danwei = ' 千円'
                } else {
                  var danwei = ' 個'
                }
                const hStr = '<b>' + this.x + '</b><dl class="dl-horizontal">'
                const pStr =
                  '<dt style="color: ' +
                  this.series.color +
                  '; text-align: left;"> ' +
                  this.series.name +
                  ': </dt><dd style="text-align: right"><b>' +
                  numStr +
                  danwei +
                  '</b></dd>'
                const fStr = '</dl>'
                return hStr + pStr + fStr
              }
              // pointFormat: '<dt style="color: {series.color}; text-align: left;">{series.name}: </dt><dd style="text-align: right"><b>{point.y}</b></dd>'
            },
            yAxis: {
              labels: {
                formatter: function () {
                  let tmpValue = this.value
                  if (sortType == 0) {
                    var danwei = '円'
                  } else {
                    var danwei = '個'
                  }
                  let numDanwei = ''
                  if (sortType == 0) {
                    if (tmpValue >= 100000) {
                      // 100,000,000
                      tmpValue = tmpValue / 100000
                      numDanwei = '億'
                    } else if (tmpValue >= 1000) {
                      // 1,000,000
                      tmpValue = tmpValue / 1000
                      numDanwei = '百万'
                    } else {
                      // 100,000
                      numDanwei = '千'
                    }
                  } else {
                    if (tmpValue >= 1000000) {
                      tmpValue = tmpValue / 1000000
                      numDanwei = '百万'
                    } else if (tmpValue >= 1000) {
                      tmpValue = tmpValue / 1000
                      numDanwei = '千'
                    } else {
                      numDanwei = ''
                    }
                  }
                  return tmpValue + numDanwei + danwei
                }
              }
            }
          }
          break
        case 'areaspline':
          attr_extend = {
            chart: {
              type: 'areaspline'
            },
            plotOptions: {
              series: {
                dataLabels: {
                  enabled: true
                }
              }
            }
          }
          break
        case 'pie':
          attr_extend = {
            chart: {
              type: 'pie',
              plotBackgroundColor: null,
              plotBorderWidth: null,
              plotShadow: false
            },
            plotOptions: {
              pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                  enabled: true,
                  format: '<b>{point.name}</b>: {point.percentage:.1f} %',
                  style: {
                    color:
                      (Highcharts.theme &&
                        Highcharts.theme.contrastTextColor) ||
                      'black'
                  }
                }
              }
            }
          }
          break
        case 'bar':
          bar_height = null
          if (pre_data.categories.length > 10) {
            bar_height = 100 + pre_data.categories.length * 25
          }
          attr_extend = {
            chart: {
              height: bar_height,
              type: 'bar'
            },
            plotOptions: {
              series: {
                cursor: 'pointer',
                minPointLength: 3,
                events: {
                  click: function (e) {
                    if (barEvent) {
                      const cname = dataNames[e.point.x]
                      const flag1 = RegExp('削除').test(cname)
                      const flag2 = cname == '*****' ? 0 : 1
                      if (!flag1 && flag2) {
                        const dataId = encodeURIComponent(dataIds[e.point.x])
                        location.href =
                          dataUrl +
                          '?dataId=' +
                          dataId +
                          '&showCategory=' +
                          showCategory
                      }
                    }
                  }
                }
              }
            },
            tooltip: {
              formatter: function () {
                if (sortType == 0) {
                  var danwei = ' 千円'
                } else {
                  var danwei = ' 個'
                }
                if (this.y > 1000) {
                  if (sortType == 0) {
                    danwei = ' 百万円'
                  } else {
                    danwei = ' 千個'
                  }
                  return this.x + ' : ' + fmoney(this.y / 1000, 2) + danwei
                } else {
                  return this.x + ' : ' + fmoney(this.y, 0) + danwei
                }
              }
            },

            yAxis: {
              labels: {
                formatter: function () {
                  let tmpValue = this.value
                  if (sortType == 0) {
                    var danwei = '円'
                  } else {
                    var danwei = '個'
                  }
                  let numDanwei = ''
                  if (sortType == 0) {
                    if (tmpValue >= 100000) {
                      // 100,000,000
                      tmpValue = tmpValue / 100000
                      numDanwei = '億'
                    } else if (tmpValue >= 1000) {
                      // 1,000,000
                      tmpValue = tmpValue / 1000
                      numDanwei = '百万'
                    } else {
                      // 100,000
                      numDanwei = '千'
                    }
                  } else {
                    if (tmpValue >= 1000000) {
                      tmpValue = tmpValue / 1000000
                      numDanwei = '百万'
                    } else if (tmpValue >= 1000) {
                      tmpValue = tmpValue / 1000
                      numDanwei = '千'
                    } else {
                      numDanwei = ''
                    }
                  }
                  return tmpValue + numDanwei + danwei
                }
              }
            }
          }
          break
        case 'column_stack':
          attr_extend = {
            chart: {
              type: 'column'
            },
            plotOptions: {
              column: {
                stacking: 'normal'
              }
            }
          }
          break
        case 'column_stack_percent':
          attr_extend = {
            chart: {
              type: 'column'
            },
            yAxis: {
              title: {
                text: '割合'
              }
            },
            plotOptions: {
              column: {
                stacking: 'percent'
              }
            }
          }
          break
        case 'area_stack':
          attr_extend = {
            chart: {
              type: 'area'
            },
            plotOptions: {
              area: {
                stacking: 'normal'
              }
            }
          }
          break
        case 'area_stack_percent':
          attr_extend = {
            chart: {
              type: 'area'
            },
            yAxis: {
              title: {
                text: '割合'
              }
            }
          }
      }
      $.extend(true, attr, attr_extend)
      return attr
    }
    window.nintApp.charts.buildCharts = function (
      pre_targetId,
      pre_chartType,
      pre_data,
      pre_colors
    ) {
      let attr
      attr = getAttr(pre_targetId, pre_chartType, pre_data, pre_colors)
      return $(pre_targetId).highcharts(attr, function (chart) {
        let i, imgSize, j, ref, results
        imgSize = {
          w: 140,
          h: 40
        }
        chart.renderer
          .image(
            '../images/graph_backtile_logo-plane-glay.png?v2018041914',
            (chart.chartWidth - imgSize.w) / 2,
            (chart.chartHeight - imgSize.h) / 2,
            imgSize.w,
            imgSize.h
          )
          .attr({
            zIndex: 7
          })
          .add()
        results = []
        for (
          i = j = 0, ref = chart.series.length;
          ref >= 0 ? j < ref : j > ref;
          i = ref >= 0 ? ++j : --j
        ) {
          if (DEFAULT_SERIES_SHOW_CNT < i) {
            results.push(chart.series[i].hide())
          } else {
            results.push(void 0)
          }
        }
        return results
      })
    }
  })
}).call(this)
