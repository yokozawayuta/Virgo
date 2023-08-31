<template>

    <i class="ads_icon" v-if="!excludesType.includes(type)">
       <img :src="require(`../../../../assets/img/adType_icon/${type}.png`)" :title="title"/>
        <b :class="color">{{finalValue}}
        </b>
    </i>
</template>
<script>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
export default {
  name: 'AdIcon',
  props: {
    type: {},
    value: {}
  },
  setup(props) {
    const route = useRoute()
    const market = route.query.Cpage || 'rakuten'
    const finalValue = computed(() => {
      if (props.value > 99) {
        return 99
      } else {
        return props.value
      }
    })
    const color = computed(() => {
      if (['topevent', 'cpc', 'm_cpc', 'email_0', 'email_1'].includes(props.type)) {
        return ('color-' + props.type + '-' + finalValue.value)
      } else {
        return ('color-common-' + finalValue.value)
      }
    })

    const adTypeOptions = {
      rakuten: {
        adTypeOptions: [
          {
            label: 'WEB広告',
            value: 1
          },
          {
            label: 'メール広告',
            value: 3
          }, {
            label: 'サーチ広告',
            value: 2
          }
        ],

        subAdTypeOptions: {
          1: [
            { label: '全て', value: 'all' },
            {
              label: 'トップ',
              value: 'top'
            },
            {
              label: 'トップ(スマホ)',
              value: 'm_top'
            },
            {
              label: 'トップ特集',
              value: 'topevent'
            },
            {
              label: '特集',
              value: 'event'
            },
            {
              label: '特集(スマホ)',
              value: 'm_event'
            },
            {
              label: 'ジャンル',
              value: 'category'
            },
            {
              label: 'ジャンル(スマホ)',
              value: 'm_category'
            },
            {
              label: 'クーポン',
              value: 'coupon'
            },
            {
              label: 'あす楽',
              value: 'asuraku'
            },
            {
              label: '送料無料',
              value: 'freeshipping'
            },
            {
              label: '定期購入',
              value: 'regular'
            },
            {
              label: 'プロダクト',
              value: 'product'
            },
            {
              label: 'ランキング',
              value: 'ranking'
            }
          ],
          3: [
            { label: '全て', value: 'all' },
            {
              label: '楽天メルマガ',
              value: 'email_0'
            },
            {
              label: 'ショップメルマガ',
              value: 'email_1'
            }
          ],
          2: [
            { label: '全て', value: 'all' },
            {
              label: 'サーチ広告',
              value: 'cpc'
            }, {
              label: 'サーチ広告(スマホ)',
              value: 'm_cpc'
            }
          ]
        }
      },
      yahoo: {
        adTypeOptions: [
          {
            label: 'WEB広告',
            value: 1
          },
          {
            label: 'メール広告',
            value: 3
          },
          {
            label: 'サーチ広告',
            value: 2
          }
        ],

        subAdTypeOptions: {
          1: [
            { label: '全て', value: 'all' },
            {
              label: 'トップ',
              value: 'top'
            },
            {
              label: 'トップ(スマホ)',
              value: 'm_top'
            },
            {
              label: '検索結果',
              value: 'search'
            },
            {
              label: '検索結果(スマホ)',
              value: 'm_search'
            },
            {
              label: '特集',
              value: 'event'
            },
            {
              label: '特集(スマホ)',
              value: 'm_event'
            },
            {
              label: 'ジャンル',
              value: 'category'
            },
            {
              label: 'ジャンル(スマホ)',
              value: 'm_category'
            },
            {
              label: 'クーポン',
              value: 'coupon'
            },
            {
              label: 'クーポン(スマホ)',
              value: 'm_coupon'
            },
            {
              label: 'レビュー',
              value: 'review'
            },
            {
              label: 'レビュー(スマホ)',
              value: 'm_review'
            },
            {
              label: 'ランキング',
              value: 'ranking'
            },
            {
              label: 'ランキング(スマホ)',
              value: 'm_ranking'
            },
            {
              label: 'クリック',
              value: 'clk'
            },
            {
              label: 'クリック(スマホ)',
              value: 'm_clk'
            }
          ],
          3: [
            { label: '全て', value: 'all' },
            {
              label: 'Yhaooメルマガ',
              value: 'email_0'
            },
            {
              label: 'ショップメルマガ',
              value: 'email_1'
            }
          ],
          2: [
            { label: '全て', value: 'all' },
            {
              label: 'サーチ広告',
              value: 'cpc'
            }
          ]
        }
      }
    }

    const title = computed(() => {
      let lable = ''
      Object.values(adTypeOptions[market].subAdTypeOptions).forEach(item => {
        item.forEach(ite => {
          if (ite.value === props.type) {
            lable = ite.label
          }
        })
      })
      return lable
    })
    const excludesType = ['affiliate']
    return {
      finalValue,
      color,
      excludesType,
      title
    }
  }
}
</script>
<style lang="scss" scoped>
@import url("./adCss.css");
</style>
