<template>
  <div
    id="selectItem"
    class="flex-container select-container"
    v-drag
    v-show="visible"
  >
    <div class="item-ul-container item-ul-container1">
      <ul class="bul item-bul compare-item-ul" id="compare-item-ul">
        <li
          class="item-show"
          v-for="(item, index) in pickupItems"
          :key="item.unique_item_code"
        >
          <img
            width="60"
            height="60"
            class="img-item"
            :src="item.item_image"
            alt="item"
          />
          <i class="ic-close icon-delete-img" @click="deleteItems(index)"></i>
        </li>
      </ul>
    </div>
    <div class="compare-item-btn">
      <NButton id="compare-item-btn" colorType="green" @click="compare">
        {{ $t('$compare_btn') }}
      </NButton>
    </div>
    <div id="itemNum" class="item-num">
      <span>{{ pickupItems.length }}</span>
    </div>
    <div id="itemClear" class="item-clear">
      <span
        id="selectItem-move-icon"
        class="info-span ic-drag my-tip-span"
        :my-tip="$t('$compare_move')"
      ></span>
      <span
        @click="clearItems"
        class="danger-span ic-close my-tip-span"
        :my-tip="$t('$compare_close')"
      ></span>
    </div>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, inject, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'Compare',
  inheritAttrs: false,
  components: {
    NButton
  },
  injects: ['compareItems'],
  setup(prop) {
    const router = useRouter()
    const route = useRoute()
    const pickupItems = ref(inject('compareItems'))
    const state = reactive({
      visible: false
    })
    const close = () => {
      state.visible = false
    }
    const open = () => {
      state.visible = true
    }
    const clearItems = () => {
      pickupItems.value = []
    }
    const deleteItems = (index) => {
      pickupItems.value.splice(index, 1)
    }
    const compare = () => {
      const uic = pickupItems.value.map((el) => el.unique_item_code)
      router.push({
        name: 'itemCompareItem',
        state: { uniqueItemCodes: uic },
        query: {
          Cpage: route.query?.Cpage || 'rakuten'
        }
      })
    }
    watch(
      () => pickupItems.value.length,
      (newVal) => {
        if (newVal > 0) {
          state.visible = true
        } else {
          state.visible = false
        }
      }
    )
    return {
      ...{ prop },
      close,
      open,
      compare,
      pickupItems,
      clearItems,
      deleteItems,
      ...toRefs(state)
    }
  }
})
</script>

<style scoped lang="scss">
#selectItem,
.select-container {
  animation: select-item-to-right 1s cubic-bezier(0.71, -0.07, 0.07, 1.77);
  background-color: rgb(88 109 125 / 80%);
  border-radius: 6px;
  bottom: 60px;
  box-shadow: 0 4px 11px rgb(0 0 0 / 50%);
  color: #2d2e36;
  cursor: grab;
  position: fixed;
  right: 20px;
  width: 480px;
  z-index: 9999;
}

.item-ul-container {
  border-right: 1px solid #b4b4b4;
}

.select-container > .item-ul-container {
  cursor: default;
  margin: 0;
  width: 100%;
}

ul.extend-ul {
  flex-wrap: wrap;
  justify-content: flex-start;
  width: 100%;
}

.select-container > .item-ul-container ul.extend-ul {
  cursor: grab;
}

.compare-item-ul {
  text-align: left;

  img {
    margin: 0 8px;
  }
}

.select-container img {
  animation: img-fade-in 0.5s cubic-bezier(0.74, -0.07, 0.3, 1.58);
  background-image: url('data:image/gif;base64,R0lGODlhgACAAPICAN3d3bu7u////5mZmf///wAAAAAAAAAAACH5BAUFAAQAIf8LTkVUU0NBUEUyLjADAQAAACwAAAAAgACAAAAD/ki63P4wykmrvTjrzbv/oCaMQmieaEaSaeu66/rOdBezda5P97j/wEWvFCzmhsbkDKlsEgBQwIfZGVgHTk006qFurtfsZbu19argsJhC5nK8mbR6LWm7Reev3Eqf2O8YcBZ7c30Qf1J4N3p7hmx/ijEahFiOfpAqeRiUlo92mYubhJ2enxeCEpSVpHWYFqgRnKyXrhSwD6qzpWSnmhSyurRtr76po8G7ZRW3DcDIraY8xRDOzxGIiRLMCrnWyYAQ2wTV3oeI0qGx5OUP5+g4xo10AfQBIe7a8OryH2Af9fVA4AuxLk6aDgATfqgF4hgafhkSSuzAsB9EgwUpSNzI/mFYCjkcVBXCsJHjBmUt/DESibDkRHbURI7U4NIkTG4yZ3Ko+bJcTp0eeCr09pOPC6EAkRVdNQNpQFJLfzil1ylqkKmOijZBmlXmGp5dMyapGfbivJ6GzDpKChXozbdw48qdS7eu3bt48+rdy7cv36XdfAJ2yGBw4GeGqyU+rGuxM8eEG0MGuWAyZaWWVeLMbBQzZ6bjOAvOjMsyTNJ+U6tezbq169ewY8ueTbv2DM2WcFe9nJZ3H8ZigDth2VsskJxljdfQWtxrEKvJieuAnps5DeqssJ/QLvnnR+tEwXvgHt77ePNzxYtyPsmtxc4YpcdXHlM3wYMr6ZfWvx+/0onI6wE4iIAB2neeb+2pNaCB8zEYEoEFgpaghPk5WJl7myG40m8QXmhhhv7VJVxhCnpY4k3KdQjih6OduCJ89blYnoYOqPgijG/pZ+ONFLKjo4w8ysXfjkHmOCSQPPboGY0xskgiktUReWOETkbJZJMY1iglh1CaWOWTV+7W5ZQNZtlciBds6eWXWYw4gZpJLolmmmOuaWZwddqp5C95GgGnng/N2RabWob5pqDZ3bkPonTiqNqftpEZ6YSETiqppY0yiimWjm4aj6KemhjqqJ4mAAAh+QQFBQAEACwKAAIAVwAwAAAD/ki63P4wPkCBvDjrPSvlYChKnjeeKFdWaet26yu/6zffZ23hPKj3o4AwkPqhBEhBazhEGUfJJIrJzNVO0eiJ2hw9Q1lpkCv0XkVhsYjc9Z1BafWaLfpu4soUm+iOweMueyF2GXgvgipvGoaHiBqEEnh5jWSJfouAM3t8GZAQkjiOGJ4PjKF0nYqRmTyiJKoRpq2oF6QMsrO0EbYKoEAKrjAlGLg9m7WwDb6/wLoQl7GsEAPUA4HOwsTSD9XVS9hH2w3d5HqVMuLj5OVjXDPpDOvy7W3oWRjy83NlPFoZ+fqYCQQYUOAvgusMMkPITiEQht0cHoRITWIPihUt8sCoFPEiw44PCYIMmW/kxIYmSVpLqSEBACH5BAUFAAQALB8AAgBXADAAAAP+SLrc/ivIAKu9OOs25/5gqHWdaJ4i6aFsW6mSK88ETNH4aed8uPeigXDA+p0ASEBrOEQZRckkisnUwY5RqYnaND1BWW2QK/ReoWHkidwFfTVp8ZicOoPjS7bPvokr83RufHB4LmxEH28XfjOHiCODi4yNehuKFZOUlRmXD35/NIeWkZiFOaKcpJ6mp5sXnQ2ZPKivqrGss7QvtgufQAu6ELAKskCOtSqSuMauwiQYxb8EwQ8lymEuAtoCGNQo0SHb292BMssg4ukXzSznGunw5FU42CLw9xnzOVEm9/jS0vz9A9hD4ECCOAzGQ8hDoTqGCR2Og0hD4kSKMyxqw1gV0SLHiAo/5ggpcqTAkgUXoky50UQCACH5BAUFAAQALDwAAgBCAEIAAAP+SDQ8+jDKSaudrd3Ne82ZJ44WqJFoajJpO66OK2/wbH/rrUe1G/yB3aOXAgKFi1zReNwRScym7imKSm/UjvVqy3K2QaH3AkYmTdCteVwpr5VaN5I9kc/hG3D4jY5bzUN4FnZ8IH5RgIF9ZGqJCnQKeo6PgnWNk5CSk5QhjH+bijGDly4ApgA7hCinpzqkq6ysN68isbauTCm2u6lcHru8oBvAwcIVxMXGEsi3yhTMsc4T0LLSEdSt1tfYqNoQ3N7L0OHTyOTPxOfHzerrpu3w8fLz9PX29/j5+voC/f7/AAMCNCawoMF/oA4qNLhpocOBkx5KFNBwosOEFg8SzCgDUEECACH5BAUFAAQALE4ACgAwAFcAAAPsSLq886PJSSuF0Op9cebg5n1hKY2kqaKpWrKRu7KyC9fmjYdwvHO6nygotBCLHRRyqFxWjk5GL5ocUSfTawN65aoC4ICRtguHn82aeV3FqNfsts8Er48fsrqdqt87+35IgHB8g2ZRhod/iWCFjI6GWolaCoOUC4CXDIGalWedoKGio6SlpqeoqaoqAK2ur7CxsDWytbavLre6tqy7vrgmv8IAvcO7uca3tMmyq87P0NHS09TVMgLYAqXZ3KLc39qd4N/i4+SU5uPo6eBa7O3u793x8tj09ev14Vf6+/z4+diVSxeKoLdzo+ZRSAAAIfkEBQUABAAsTgAfADAAVwAAA+lIutz+bsgBq71tTsw70aAnRmA4jmV6iqm6Yq37VrE8k7V207m+4z3KLxOUDIG9IzGoRLaajxwUUpvyTNarMMvter/gsHhMLpvP3IB6zW6727O3fM5e0e/zE34PH/H/AXqAe3aDdHGGb2iLjI2Oj5CRkpMKAJYAZpeaY5qdmGCenaChol2koaannlyqq6ytm6+wlrKzqbOfWbi5EAK+Ai+4Fb+/wbC9xMXGp8jJwDfMD87K0KXS0887scPYYti+3t1h39lf32Pn4+Lq0+Hr5u9e5O7O6PFd6ez1+vtg+f7t6BEj088euCkJAAAh+QQFBQAEACw8ADwAQgBCAAAD+Ui63P5QjUmrvTbqHbH/FSdyYPmN6GOuWepKbPy+sTy7tXnP+bn/wKBwSCwaj8ikcslsOp/QqHRKCFgD1Nd1mx1tv9iuBvwVR8hgswNNVjPYbXcVXpbP6Vf7HR928/N2f1Z6gkYAhwA3f0SIiIp4Q42NO3SRkodAbJaXiZl1EQKhAhycmEFcGqKipKVPqqobpaZMr6uxrU21oay4S7qjvJe5uiOytMQixr7Iyb1Ivyiync/MzZxK0NHKR9na19S1L9tF3d7C3NXmkujh4uNC5SnvQfHy30T16o7k6S7n/O12TGL3So+DfHYQylHohqEahw8LGnwAa2KDBAAh+QQFBQAEACwfAE4AVwAwAAAD/ki63P4wyjfqmDjrzYn9XSiOzWdeZKpKp7m+sNe6cR3Ora1reL7/kN4JSHQIacXkEZQsLi1N5RMVBU41gqzgF+gGRk+MVqvzesHHyXhcM5tJQvU623Z3VTjJnByzn/FIEHt0EwCGABh+dytMEYNbhYeGiYpRj5ARkpITiotFjxiah5R+SZehooicnZ+DGamqq6VAoK+pGqw/taiiuJU7u7yaG7k1pxqwxMUwwcKbyrPMzZG90NEr09TDHMsp2drP3L8q3xLJHd0i5ea3Iekcxx3n6O9YriLz9Ncd9/jtIuNC9AuRT58bb2tSFDToiQQbhf9GvKnibBTFKAsv/sioFFEHx441PoKEIXLki2omiYRLqSABACH5BAUFAAQALAoATgBXADAAAAP+SLrcLlC4Sau9OLfItf/gx41SaJ4hOaJsS6mkK7ewOt9gbeM8pse94OS3EhoXxM5xmYwsj03IE9qcUokngBYgHHgHmWR2q+19vz4dikzGnc+XWou9db+9aSWLXr/d0XFOLnxlFwGHARh/eFYEhFyGiIeKi1aPkBWSkheLjEuPGJqIlH9Pl6GiiZydn4QZqaqrpUagr6karEK1qKK4lUG7vJoeuTinGrDExTPBwpvKs8zNkb3Q0YOuH8kfy3vZ2rcg3WN8Idvcv97l5uHi6SbHIOfo7yDTyO3u1/brJvP6b9b0Y1fNRD1+bVD8A+hJYCGF+QwCakRtGEUrCy8KyagTsQfHjjg+gpwhcqSMgiaNPOORAAAh+QQFBQAEACwCADwAQgBCAAAD9Ugk3P7wqUmrvZjGzV3+4NWNXGiCZCqdrKW+QitPsDrf9Xjv+bb/wKBwSCwaj8ikcslsOp/QqHRKPQGugKoMy9WauOCsNxMGjy/l8JmSLq8Jbfc6rj7TzfY79q3f5/t8gIF3OwGGAUZ6hYeGRXQ/jIxEbUGRh454QJaXmFdDm40gA6MDUqCIoqSjUKeoGaqqT6chsKROrbS1pU2zubW8oCe6u0u9vrBMxsexSrjCusXBLMPNysu2SdbXq0ja28RG3qm/R+LjyOHmH9TpmzvsRdI38ETyM/T1kUD4+aE//G8mAAxIYGBAg28QrlF4hmFDdAQxMEsAACH5BAUFAAQALAIACgAwAGwAAAP+SLrc/ktIAau9bU7Mu9KaJ1bgNp5MaaKnurKiS8GtS4/yjdt6J889TC4oHBItxiOJp4Qkm44nNCKdEqrTnzXKhAC+gB6WAAbrsOX0rctIu2HshXvOKlXmdFTIgs9P+35QgG9/g2VbhodWiWaFjIiPkINbcoCUlXiXbYSam1+doKGio6SlpqeoqToBrK2ur7CvMLG0ta4otrm1J7q9siO+wQG8wr24xbazyLGqzc7P0NHS09TPA9cDo9jboNve2Zff3pTi31bl4lDo6U3r5kru4/Dx2Or01+334PP0U/cs3Cr0Q/HugTsY5SCgu5FQoTwaCwXW0xExXEOLF8ll3LIqrlNFjew0feS48dxIkyFBpiS5EmVBjC9ZxnQ5019JmhM9tlSJT1tOCwkAACH5BAkFAAQALAAAAAABAAEAAAMCSAkAOw==');
  background-position: center;
  background-repeat: no-repeat;
  background-size: 30px 30px;
}

.select-container > .item-ul-container img,
.select-container > .item-ul-container ul:not(.extend-ul) {
  cursor: default;
}

#selectItem img {
  animation: img-fade-in 0.5s cubic-bezier(0.74, -0.07, 0.3, 1.58);
  background-image: url('data:image/gif;base64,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');
  background-position: center;
  background-repeat: no-repeat;
  background-size: 30px 30px;
}

.select-container > .item-ul-container label {
  margin-bottom: 0 !important;
  white-space: normal !important;
}

@keyframes img-fade-in {
  0% {
    opacity: 0;
    transform: scale(0);
  }

  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes select-item-to-right {
  0% {
    opacity: 0;
    transform: translateX(-100px);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

.select-container .item-num > span {
  cursor: default;
  display: inline-block;
  height: 100%;
  justify-content: center;
  text-align: center;
  width: 100%;
}

.select-container .item-clear > span,
#imgClear > span {
  align-items: center;
  background-color: rgb(68 68 68 / 70%);
  background-size: 20px 20px;
  border-radius: 100%;
  box-shadow: 0 3px 5px rgb(0 0 0 / 30%);
  display: inline-flex;
  height: 24px;
  justify-content: center;
  margin: 0 5px;
  position: relative;
  width: 24px;
}

#imgNum > span {
  cursor: default;
  display: inline-block;
  height: 100%;
  justify-content: center;
  text-align: center;
  width: 100%;
}

#imgNum,
.select-container .item-num {
  background-color: #f00;
  border-radius: 100%;
  box-shadow: 0 0 0 2px white, 0 0 8px 2px #f00;
  color: white;
  height: 20px;
  left: -10px;
  position: absolute;
  top: -10px;
  width: 20px;
  z-index: 101;
}

#imgClear,
.select-container .item-clear {
  color: white;
  cursor: pointer;
  display: flex;
  font-size: 14px;
  position: absolute;
  right: 0;
  top: -10px;
}

#compare-item-btn,
.select-container .compare-item-btn {
  margin: 0 10px;
}

ul.bul > li {
  align-items: center;
  counter-increment: item-counter;
  display: inline-flex !important;
  height: 60px;
  justify-content: center;
  position: relative;
  width: 60px;
}

.select-container .bul > li,
#selectItem .bul > li {
  margin: 18px 6px;
}

#selectItem .item-ul-container1 {
  overflow-x: auto;
  width: 380px;
}

#selectItem .item-ul-container1::-webkit-scrollbar {
  display: none;
}

#selectItem .item-bul {
  margin: 0;
  padding: 0;
}

.hidden2 {
  display: none;
}

#popup_message {
  text-align: left;
}

/* customize */
.flex-container {
  align-items: center;
  display: flex;
  justify-content: center;
}

.flex-container1 {
  align-items: center;
  display: flex;
  justify-content: left;
}

#selectItem .item-ul-container a {
  cursor: pointer;
  text-decoration: none;
}

tr.notice-target {
  animation: change-box-shadow 0.3s;
  background: rgb(0 0 0 / 30%);
  box-shadow: 10px 0 0 -6px inset #7a8a97;
}

@keyframes change-box-shadow {
  0% {
    box-shadow: 0 0 0 0 inset #7a8a97;
  }

  100% {
    box-shadow: 10px 0 0 -6px inset #7a8a97;
  }
}

li.notice-target {
  animation: change-box-shadow-2 0.5s forwards;
  box-shadow: 0 0 0 5px #ecf1f6;
}

@keyframes change-box-shadow-2 {
  0% {
    box-shadow: 0 0 0 0 inset transparent;
    transform: scale(1);
  }

  100% {
    box-shadow: 10px 0 0 -6px inset #7a8a97;
    transform: scale(1.2);
  }
}

.ic-drag {
  background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAHlElEQVR4Xu2dW+hnUxTHv8s74lU8KaU8odwmoxGDUMwDZZRxyS2XGC/ITMaLSy5h5DJTKB7MFBOGCLkWnpRSnsgr4d3S0v7l9/9dztlnn733b//2/u6Xf/1/+7L2Wp+z9j77nLOWgKVpDUjTs+fkQQAah4AAEIDGNdD49OkBCEDjGmh8+vQABKBxDTQ+fXoAAtC4BhqfPj0AAWhcA41Pnx6AALSpAVU9BsC7bvaXiMgfLWqiWQ+gqm8BuNIZ/YCIbCMAjWhAVXcBeGhmurtFxP7fVGnOA6iqXfV29S8q20TkQEsENAWAqp4M4AsAtv4vKrYPOEdEfmwFgmYAUNUjAHwKYFOPcT8HsFlE/mkBgpYAeB7ALZ5G3Ssit3rWXetqTQCgqmbM5wZa6jYRMWiqLtUDoKpbAHwUaMXzReTjwLZr0axqAFT1OABmwJMCrfETgC0i8ltg++Kb1Q7A9GFPqDGqPiSqFgBV3QPg/lCrz7R7REQeiNRXUd1UCYCqXgPgtcia3i4ir0fuc+XdVQeAqp4O4IOOw55Qpdsh0YUi8m1oByW2qwoAVT0SwGEAZyVS9lcAtorI34n6z95tbQC8AmBHYi3uE5HrE4+RrftqAFDV7QBezaS5a0Uk9h4jk+gbh6kJgM0LHvEuUqrV6yr2vKCv2KNjn3p9/az892oA8NHkkvcAZps29V4AAZgnhwD4XE3rWIceYN5q9AD0AOt4LYfJTA9AD7DoZVBuAsOup/VrRQ9AD0APMMMAN4HcBK6fKw+VmEsAlwAuAVwC5j4J411AqEtdt3ZcArgEcAngEsAlYJoB3gbyNnDdVvJwebkH4B6Ae4BS9gCqehmAv3K+WlWiB1BVe0XtKBF5J9y3hbfMvgdQ1aMBPAngOvteX0TOCxd/WMtCAfjE4hEA2A/gbhH5c9isxtXOCoCqnuGMb3+tEADVCQCmj28cBPY3S8kGgKraFW9XvnmASSEAGwEwvZgHME9gHiF5yQKAqj4KYOeC2RCAeQAmanpMRO5LTUBSAFT1BADPArh0yUQIwHIATGWHANwuIr+kAiEZAKp6EYBnAJzYIXxuACw2YF8swF0isjuVwmf71W4ArPrPAO4QkfdTyJQEAFW9B8DjHgLnBqC4cwAPACZqvFdEnvDQ6aAqUQFwodhedrd4PoIQgH4PMK1H2xjeEDOEXTQAVPUUAC8CmNzieQEA4DOfiiPqKLAhQeZsiNjZrnO5/4lc57pzAN8p2i3iTSLyg2+DrnpRAFDVqwC8MHOLF0M+9rFYA3areLOIvDlWQaMBUNWHAVQZP2escjO03yMiD44ZJxgAVT0WwEsArhgjANuO1sBBADeKyO8hPY0B4DsAp4YMyjbRNfC9iJwW0usYACxezpkhg7JNdA18LSJBcZHGAGAh120JmGTdiD4rduilActvYEtAUMqbYAAmonk+YvWaCSsN1sDoYBajATCRXRYO8wbLEjEMnhkbdGrArna76kdnN4kCgIPAsnHYWUBfQobpmVmgpdQHQbOaLOUgaCLX0IMgS2hhZwBRsppEA8BBYFk57Omfb2IGHgUPOwre654ORstmEhWAqX2Bb4IGAuAPQJIEFkkAcN7AEjVYlo6uWP0EoB8Ay1lgxk+SuCIZAA4CS9jwdMetIgHoBsA2eXemTFiRFICpJWFZ7H4CsByALDkKsgDgvIHF8Lc3hKZvFQnAPAB2i2dvAGXJTZANAAeBxfJ/aiqcOwHYCIAdr9+VMydBVgAcBBbT3yCwsO4E4H8A9jnjZ81FkB2AqX2BhXf/lZ+G/fdp2PGrCj+/MgBWcdTr+dxi9Pn6KuYWOiYBmNccAQilqfR29ADzFqIHoAco/bqNJx89AD1AcV8GxcM7rCcuAVwCwshZx1ZcArgEcAmYYYBLAJeAdXTmYTJzCeASwCWASwBjBU8zwD0A9wBh6+k6tuIegHsA7gEa3wMUFyVs1Z6UewDuAVbNYJzxXdTtvu/+bDB7Baur2PeKfcVeGvGp19fPyn+vxgO48PNvZ9Lo5asK7x57ftUAYIpRVXuz1oJSpyz7RcTeaK6i1AaARSI/PDBW4RBDWoy+rblj+g8RcGjdqgBwXsACVRoE02Hph+plUX2LzWfGzxbLP4bQfX1UB4CDwJYBWw5ilh25YvjHFLqvryoBcBAsy1HQp5NFv2eJ3R8i2Ng21QLgILBETMtyFfjq7pCIWIKrKkvtAFjCCgus0JWzoMuwFqt/S8qEDaumqmoAnBewxBXvBSr64lSJGgLlid6segAcBL4JLKYVnCRBQ3QLjuywCQAcBEMOiao67OlipCUALITdlx6HRHaff3bMrBwjL9KkzZsBwHkBy2pigRaXHRLZYc+mWNk4klouUudNAeAgsOwmbyzR39UxsnBEsk2WbpoDwEGwKMvJ6OwbWSwWeZAmAXAQWAy+SbaTgyLSZNj7lgGwlDcfugvqgtCUK5EvyOzdNQtAdk0XOiABKNQwucQiALk0Xeg4BKBQw+QSiwDk0nSh4xCAQg2TSywCkEvThY5DAAo1TC6xCEAuTRc6DgEo1DC5xCIAuTRd6DgEoFDD5BKLAOTSdKHjEIBCDZNLrH8Bf6jMn1eUdL4AAAAASUVORK5CYII=');
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
}

.ic-close {
  background: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAALMklEQVR4Xu1dZ6xuRRVdS/9osEWjokajMcSYqIkRUcGAWBOpojSlGcCGWJCAAiKoFAtBQCEIFooIiogo2FCRKIpoNBoLiS0aezSxEMsPl1kv8/Ap9/HOOvec880p++/d+8zsPeubOzO7EQvN2gKctfaL8lgAMHMQLABYADBzC8xc/WUHWAAwcwvMXP1lB1gAMHMLzFz9ZQdYADBzC8xc/WUHWAAwcwvMXP1lB1gAMHMLzFz9ZQdYADBzC8xc/WUHWAAwcwvMXP1lB1gAMHMLzFz9ZQdYADBzC8xc/d53AElPA/Cmhnb+A4DrSH6wIf+o2CQ9A8AJwaRPJnlDwB+zDgGAkwIAbFTgtSTfFWtTsYCk1wA4M5ziPiQ/GspE7EMAYFsAnwSwdTQzYC+SHw9lqmSX9DwAV4WTux7AriT/GcpF7L0DwLORtAeAq6OZAX8B8HSS3wrlqmKX9AQAXwRwr2BiPwKwG8kfBzKtWAcBQAHBKwC8J5zl9wDsTPKPoVwV7JLuB+BLAB4bTOi28svv9X//xvkMBoACglMBvCEwhlmvJblrKFMFu6RPAdglnMxBJC8JZVqzDwqAAoKLABwUzvhckkeEMitll+TdzrteQseRPC0RWC/vKgCwFYBr/P89nPyxJN8eyqyEXdIxAN4WDn4eyRQw4RB3ZB8cAGUX2KbcDB4VarAfyStCmUHZJe0L4PJwUP+r2J2kQrl1s68EAAUEfiDy9fAegRb/KIfCrwcyg7FKenI59N0tGPQ7ZfF/Gch0xroyABQQHAAgPfDcCmBHkr/vzAodfEjSAwDcCCDZ1Xy78V1/ZYBeKQAKCI4FcHq4Bp8j+ZxQpld2SZ8F8OxwkN5f+rY0n5UDoIDgbABHbmmy//f3C0keHsr0wi7pAgCHhR8/imT6NBwOsWX2KgBQQOCnUj+ZJvRGkm9NBLrmlWTnzlvC755J8qhQphf2mgDwoPJcvF2o6YEkLw1lOmGX1OYMcyXJvTuZQAcfqQYAZRfwu/knADwk0O3f5VD41UBm3aySdiiHvrsEH/Nhb0+SvwtkemWtCgAFBLsXECSK/wzADiR/kwi15ZXk3cqAe0TwjV8B2KM251Z1ACggeBmA8wLjmvUGkjuHMq3YJdnB43eMhLz4fgGtiqoEQAGBD1ZJ9IzFLiJ5SJ8WluRopYPDMY4geW4oMwh7tQAoIPgAgHRB30yyaQhaZGRJJwM4MRICTiN5XCgzGHvtALgngI8BeFZokUNI2uvYGUnyrz6NVbyU5IGdTaKHD1UNgLIL+GnVoWGPDvXfiaSfZtdNknYE8OXwQw7oeD7JP4Vyg7JXD4ACAruODYIkrMqn7qeQXJeTRdJDAXwtvJr+xI9aJB3RVDWNAgAFBG0eXW4i6ft6a5Lk6972wQccxOnF/3QgszLW0QCggKBNoMVlJF/UxsKSPgTghaHs4SQvDGVWxj4qABQQOF/g1aHFTiEZXSkl2cdwfDjOSSR9UxgNjREAnvNHALwgtPJhJN/XREbSoQDSX3E13skmOm7kGR0Ayi5gX8GVAByBk5DzDPyKt1mS5NdEx/En9BkAe5P8WyJUA+8oAVBA8MTyRuBTelNy7uF2JH++loCkhwP4BoD7N/0ggO97NyLpZI7R0WgBUECwZ0m5SvS4heSaLmdJXnwDqyn9udz1v9BUoDa+xHC1zX3DfCS1yTi6guR+myokyZG8juhNqPMXx2TwLnhHD4ACgjYn9tNJbshSkuRkjNeHBj2epDOdRk2TAEBZxDaOo5eW1Ts/XMXRZSptTr8pAeDe5XqYRuaGa78hq8nRvL2mbaeTass/GQCUXcAOI78RPKatQbYg51R1L/5Pe/r+4J+dFAAKCJ4JwFU17tOxNR3H58XvxMPY8dxaf25yACggcPZxp/EA9gmQ/HBrS1cqOEkAFBD4VN9VqvUxJN9R6Rqua1qTBUABwTkAXrkuCwFnkXSBp0nS1AFw13Io3Kvl6tnf4P/7g6dtt5xvLDZpAJRdwL4C3wxSx5GTOLz464ooildkYIE5AOBhAFxUYgHAGuCaNAAk+V+Ar4Rp0ulGUzki2W7e5V/AwDtTJ8NJejeA9RaXOptkGoHUyfyH+MhkdwBJTsY4pSMjjqZAVarvJAEgydlEdg51SQeQdJDopGhyAJBkZ5BP/XYOdUmOJvKtYJAKnl1O/M6+NSkASLITyIufZhE1tbcrevlQ2HsN36YTWi/fZAAgyc4fP9y4Jn+f5Jp+jgFc3MF9Wjn9tqSLAaSJmC8p47w3HO98kq5hMHqaxA4gyWXmXG4uodvTtiW1KWJ9Ism0OFQyv0F4Rw8ASa8CcFZorctJ7r+pjCS7ev8nULTBNw8l+f4GfNWyjBoAkpwd5ENfosfNJNd8Fpbk9/8nBavlpha+GbhI5CgpMVxVCpa6vD70JRXFHNXjxJBfrKWMJPsNnBvwwEDZH5ZD4Q8CmWpYRwmAkrPvd/okicNG32LRiJbFINzfxz2O/lrNyjacyOgAIMlzdrEI9yFKqHESR8tyML0XqEqUbco7RgC42tbLmypY+Nx/z+3rGpOkNu3uTiWZppQ3nlMfjKMCQMu6vBeTTMu6bbC1pDbtbaotCbcWgEYDAEkvBpBeuW4kudN6fjmSXBzKRaKa0r/KodDNMKqnUQBAksvE+dDnsnFNyaFcLhLlYlGtSZJvGS4SlaShu3StD4X2HVRN1QNAkh07PvQlnThsdNcOvqkL60tykai0GPVXSmHoqnseVg0ASS4L546jaQ3gzpM4JPnl8LIQUHdIQw/le2evHQDuA5BW+OotbbtllNEZJI/ufSVbDlAtACS5757LwiV0AcmNHr5ErjGvJHsO01Y11XZDrxIALR0815NMawo3XvhNGSV9HoCTUBNyDIEPslVRdQCQ5Cye1FAuzfpUkr8dwrqStgbgQ94jg/F+XSqI2tdQDVUFAEku3uRDnztyNCW3jNme5M1NBbrgk2SvoW8ZScuYW0rXkEE6mzTRsxoASHpw6SnsvkEJ7UvSLuHBSdI+JesoGftqkm0TVZJxGvHWBACXXtmt0az/y7TyeP2WjaLPIelAlpVTFQCQ1MbBU02hppat4quoObByALS8W19HcpeV/3w2mYCkawE8N5zT/iTTTuPhEHfOvlIAtPS7OwLHgR1O1KiGJLm8rB1HSU6Cu4m4bXz6zNyZ3isDgCTH77tJ5FaBNn8vTSK/GcgMxipp29JM8u7BoO4q4g7ia4apBd9pxboSAEiyY8fu0m3CWTsrx3GA1VIJVHVKekLXFRAMnoY+OAAk+Rfv7Jq08eLRJM9IrLoqXkmvA/DOcPyVJJusAgCXAHD/n4SquTY1nbSkswEc2ZS/8J1AsquU9kZDDwqAlkWZryGZBoA2Ur5vJkk+47gXckIHk3Sa2yA0GAAkuVKHK3Yk9F3HAtTee29zCkm6LwB3KHlcoPRtfhDbUmeT4Ht3yjoIACS5sYOjehJyMwYv/rcTodp4JT2+gCCpV3BrORT2nobeOwDK1cgnfnvQEnJMXQqa5PuD8Ury2/9V4YBONvH1sNc09CEA0Ca+vtoAinARb2eX5GqjZ4byvSefDgEAX/eadvO2P98ZNu7CNTkqtYuSHAUntPRakqZ3AExuFSem0AKAiS1oqs4CgNRiE+NfADCxBU3VWQCQWmxi/AsAJragqToLAFKLTYx/AcDEFjRVZwFAarGJ8S8AmNiCpuosAEgtNjH+BQATW9BUnQUAqcUmxr8AYGILmqqzACC12MT4FwBMbEFTdRYApBabGP8CgIktaKrOAoDUYhPjXwAwsQVN1VkAkFpsYvwLACa2oKk6CwBSi02M/z/1HxSu5uigggAAAABJRU5ErkJggg==');
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
}

.ic-extend {
  background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAFj0lEQVR4Xu2dT6inUxjHv9/sWNhZsGChJGIhEdHMyKCUiYhC8m/KwoxSCmGaWLDwp2wuNQtSTIgFIzRX5N9ShJUpk5VSypJHJ2+6zdx7f+/vd5/zm/d5nu9bs5pzvu9zvs/nnnOec2/nJfSUdoClR6/BQwAUh0AACIDiDhQfvmYAAVDcgeLD1wwgAIo7UHz4mgEEQHEHig9fM4AAKO5A8eFrBhAAfRwws8MAtvVRL6e6SnJ7j1F3mwHMzHoEXFWTZJdcdRFtSRIAvqgKAF8/w6kJgHAp8w1YAPj6GU5NAIRLmW/AAsDXz3BqAiBcynwDjgjA/QBO97WhrNpvJFd6jL7bOUCPYKXp74AA8Pc0lKIACJUu/2AFgL+noRQFQKh0+QdbGgAzuwfAUZIf+VsbQ7EsAGb2AoA9AP4CcCnJ72OkzDfKkgCY2b0AXllj5TcALif5t6+901crB4CZXQLg63VS8yrJ+6afMt8ISwFgZqcC+ALA+RvYuJfki74WT1utGgBvALhtRkquJvnJtNPmF10ZAMzsUQBPj7DuFwBXkjw6om34JiUAMLNdAN6dI1vvk7xhjvZhm6YHwMzOBbAK4LQ5s/QMycfm7BOueWoAzKyN72MAVy2YmTtJvrZg3xDdsgPQdvQPbiET7ZBoB8lvt6Ax6a5pATCzBwC87OB+OyTaSfJPB63JSaQEwMx2APjU0e0DJO921JuMVDoAzOwMAIc2OexZ1PxHSD67aOep9ssIwFsAbu5k+C6S73XSPiGyqQAws/0AHu/o5BEA15L8ueM7liqdBgAzux3AMkq2QySvW2qWOr4sEwDtjzp2dvRqrfSFJL9b0ru6viYNAM0lM5t1IUX7/ydnOLpvODncqNkRkm0pSPGkAmBWRszsqTEAkGztSjwC4Pg07xMASdnXDHB8YjUDaAZI+uO+zrA0A2gG0CbwGAa0BGgJ0BJwjAOqArIioT2A9gDaA2gPMPsoWAdBSdcALQFaArQEaAnQErCWAZ0D6Bwg6YKvo+BRidUMoBlgFCgpGqkKUBWgKkBVgKoAVQGbL2j6ZVCKBV9VwKg0qgpQFTAKlBSNVAWoClAVoCpAVYCqAFUB/zugTaA2gSn2d6MGoU2gNoHaBGoTqE2gNoHaBObcBJrZWQDav40ejwsiQLJdPZviSVMFmNk5AH5aUlYOkrxlSe/q+po0ADSXzKzdD3hNV8f+E7+D5OtLeE/3V2QDoN0M/iGAMzs6l+oW8VQADLPAjQDe7gTAOyRv6qR9QmTTATBAMPbrIPOY/mNbXkj+Ok+nqbdNCcAAQbs0sl0e6fW0G0LTfWAyMwDtC2HtxvCLHAh4iGT70GS6Jy0Awyxw2fDFkJO3kLkVkru30H/SXVMDMEDQPga5smAWPgewjeQ/C/affLf0AAwQPA9g75zZ+B3A9uzfFC4BwADBvIdEt5J8c05owjWvBEA7HPps5CHRfpJPhMvmAgGXAWCYBdo9/x/M8CndYc9m4y0FwADBwwCe28CUdtjTPiP/xwI/TCG7lANggOAAgLvWydgVJNvXxcs8VQE4CcBXAC5ek+ndJBctF8MCUxKAYRa4AMCXAE4B8BLJPWGzuIXAywIwQHA9gLOzHvOO4aI0AGMMyt5GAGTP8IzxCQABUNyB4sPXDCAA+jhgZu0Dzuf1US+n+gPJgz1G3W0GMDPrEXBVTZJdctVFdKixBYAjrQLA0cyIUgIgYtYcYxYAjmZGlBIAEbPmGLMAcDQzopQAiJg1x5gjAnC4/U29oweVpVZJbu9hQLdzgB7BStPfAQHg72koRQEQKl3+wQoAf09DKQqAUOnyD1YA+HsaSlEAhEqXf7ACwN/TUIoCIFS6/IMVAP6ehlIUAKHS5R+sAPD3NJSiAAiVLv9gBYC/p6EU/wUab76QI1vKAQAAAABJRU5ErkJggg==');
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
}

.ic-collapse {
  background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAFl0lEQVR4Xu2dO6hdRRSG/78VtBIRsbASRBuxMArGG0xELRR8Jyhoo7EyjRamMClMoY2pEm0UFGN8gRYqPsjVgI9CbBTBykJExErBdslc5+L1nHj3OfvM7Duz1r/bu2ftWf/67po1c/aeIXSFVoChvZfzEADBIRAAAiC4AsHdVwYQAMEVCO6+MoAACK5AcPeVAQRAcAWCu68MIADiKGBmLwF4aMDjl0k+HEWVUBnAzM4AWBsI7jrJPQLAoQICYD6oygDzmigDOPzn33BJGUAZQDXADAMaAjQEeE34835pCNAQoCFAQ4DWAbYyoBpANYBqgBkFtA7gFQkVgSoCVQSqCFQRqCJw+zFONYBqAP0c7JIBFYEqAlUEqghUEei2CDSzIwNj142LvBIG4LPt7JAcek43Q6ibpWAzux/AqYmU30/y9YmeVfUxngA4D8CHAG6oqhhwFsAtJP+q/JxJzLsBIL/ydU2G4MJK6v2eg/9NJfuTm3UFQIbgAQCvVFLyQZKvVrK9I2bdAZAheAbAU4UVPUbycGGbO27OJQAZgrcB3FlI4XdI3lXIVlNmPANwCYBPAFyxouI/ANhL8pcV7TTZ3C0AOQvsA/DRisrfTPLjFW0029w1ABmCxwE8PzICh0geH9m2i2buAcgQvADgkSUj8iLJR5ds093tIQDIEHy+xCLRWZK7u4vmiA5HAiAVgwmCoUWitNizm2Qq/txfYQDIWeBuAG8ORPUekm+5j3x2MBQAGYKnAfzfr3lHSB6NEvzkZzgAMgSnAdw7E+g3SN4XKfiRAbgAwBcArswB/x7A9ST/EABBFDCzXQC+zO5eR/KrIK7/x82QQ8CmAmZ22UYaJH+KGPywQ0DUYJ/L79AZQCAEnQUo8P8qoAwQnAYBIACCKxDcfWUAARBcgeDuF80AZrZ/xIsXwUOwtPvpRZViX0CVBiD9ypZ+bdNVT4GjJb9NFAD1AlXLsgCopWwndgVAJ4Gq1U0BUEvZTuwKgE4CVaubAqCWsp3YFQCdBKpWN5sG4DYAT9TyXHY3FHiO5PultCi6DlCqU7IznQICYDqtm3ySAGgyLNN1SgBMp3WTTxIATYZluk4JgOm0bvJJAqDJsEzXKQEwndZNPik0AGZ2aYoKyZ+bjM4EnQoLgJldC2Dzg9BdJL+eQO/mHhESADM7P38eflWOyHf58/A/m4tQ5Q5FBeA1AOkF1q3XKZIHKuvdnPlwAJhZ2kM47SV8ruswyWPNRalih0IBYGa3A3h3QM87SL5XUfOmTIcBwMwuxz+HPVw0EIHf0n6CJH9sKlKVOhMJgLRx9E0L6vgpyb0L3tv1bSEAMLO0V3DaM3iZ6zjJQ8s06PFe9wCYWdrv9+TI4BwkmfYZdnu5BsDM0jFx6ytGb43ktsfIrWh/R5u7BcDMLgaQ9vnfXOwZK3RaJNpH8texBlpu5xmAdK5fqZ0/T5NM5xK6u1wCkE8QLf2VctHXsVshyR0AeY+CtNRb4zpQ8tv8Gh1c1qYrAMzs6nxw5NBiz7I6bd6fFonSqaHfjjXQWjs3AJhZOjr2g3TYQ2WR06ETt+ro2MoqL2vezA4COLFsu5H3P0Zy7NrCyEfWaeYmAyR5dHz88pC4AmDIfTM7A2Bt4L51knuGbHn5uwCYj6QA8EL3rB/KAPORVQZQBvD6/z7vlzKAMoCKwBkGNARoCNAQMKOAZgFekVANoBpANYBqAK0EbmVARaCKQK8jvtYBFomsMoAywCKc+LhHswDNAjQL0CxAswDNArYf0bQS6GPE1yxgkThGmwU8u8B29mk79icXEc/DPaEA8BCw0j4IgNKKdmZPAHQWsNLdFQClFe3MngDoLGCluysASivamT0B0FnASndXAJRWtDN7AqCzgJXurgAorWhn9gRAZwEr3V0BUFrRzuz9DY97wpAiVyOWAAAAAElFTkSuQmCC');
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
}

ul.bul {
  counter-reset: item-counter;
}

ul.bul > li::before {
  bottom: -18px;
  color: white;
  content: counter(item-counter);
  display: block;
  font-size: 12px;
  position: absolute;
  text-align: center;
  width: 100%;
}

.icon-delete-img {
  background-color: #373231;
  background-size: 14px;
  border-radius: 100%;
  height: 20px;
  position: absolute;
  right: -10px;
  top: -10px;
  transition: all 0.3s;
  width: 20px;
  z-index: 999;
}

.item-show {
  align-items: center;
  color: white;
  display: flex;
  flex-flow: column;
  padding: 0;
  position: relative;
}

.img-item:hover {
  transform: scale(1.1);
}

li .icon-delete-img {
  opacity: 0;
}

.item-show .icon-delete-img {
  opacity: 0;
}

li:hover .icon-delete-img {
  cursor: pointer;
  opacity: 1;
}

.item-show:hover .icon-delete-img {
  cursor: pointer;
  opacity: 1;
}

/* customize */

/* tool tip */
.my-notice-panel {
  animation: notice-show 1s ease-in-out;
  background: rgb(75 75 75);
  border-radius: 10px;
  color: white;
  cursor: default;
  font-family: 'Hiragino Sans', 'ヒラギノ角ゴシック',
    'Hiragino Kaku Gothic ProN', 'ヒラギノ角ゴ ProN W3', Roboto, 'Droid Sans',
    YuGothic, '游ゴシック', Meiryo, 'メイリオ', Verdana, 'ＭＳ Ｐゴシック',
    sans-serif;
  font-size: 14px;
  left: calc(50% - 150px);
  padding: 10px;
  position: absolute;
  top: -10px;
  transform: translateY(-100%);
  width: 300px;
  z-index: 99999;
}

.my-notice-panel.removed {
  animation: notice-to-up 1s ease-in-out;
}

@keyframes notice-to-up {
  0% {
    opacity: 1;
    top: -10px;
  }

  100% {
    opacity: 0;
    top: -50px;
  }
}

@keyframes notice-show {
  0%,
  50% {
    opacity: 0;
    transform: translateY(-150%);
  }

  100% {
    opacity: 1;
    transform: translateY(-100%);
  }
}

.my-notice-panel::before {
  border-color: transparent;
  border-style: solid;
  border-top-color: rgb(75 75 75);
  border-width: 10px 13px;
  bottom: -19px;
  content: '';
  display: inline-block;
  height: 0;
  position: absolute;
  right: calc(50% - 13px);
  width: 0;
}

.my-notice-panel .my-notice-body {
  animation: notice-body 1.5s ease-in-out;
}

@keyframes notice-body {
  0%,
  50% {
    opacity: 0;
    transform: translateY(30px);
  }

  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.my-notice-panel .btn-sm {
  align-items: center;
  display: flex;
  font-size: 12px;
  height: 1.4em;
  justify-content: center;
  line-height: 1;
  padding: 2px 5px;
}

.align-right {
  float: right;
}

.my-notice-header {
  text-align: center;
}

.remove-notice-icon {
  cursor: pointer;
  float: right;
  font-size: 14px;
  font-style: normal;
  position: absolute;
  right: 10px;
  top: 5px;
}

.my-notice-for-compare {
  font-size: 12px;
  transition: opacity 0.3s;
  width: 200px;
}

.my-notice-for-compare .my-notice-footer {
  display: flex;
  justify-content: center;
}

.my-notice-for-compare::before {
  right: calc(100% - 65px);
}

.my-tip-span::before,
.my-tip-span::after {
  bottom: calc(100% + 10px);
  content: '';
  display: block;
  font-family: 'Hiragino Sans', 'ヒラギノ角ゴシック',
    'Hiragino Kaku Gothic ProN', 'ヒラギノ角ゴ ProN W3', Roboto, 'Droid Sans',
    YuGothic, '游ゴシック', Meiryo, 'メイリオ', Verdana, 'ＭＳ Ｐゴシック',
    sans-serif;
  opacity: 0;
  position: absolute;
  transition: all 0.3s;
  white-space: nowrap;
}

.my-tip-span::before {
  align-items: center;
  background: rgb(88 109 125 / 80%);
  border-radius: 2px;
  content: attr(my-tip);
  display: flex;
  flex-wrap: nowrap;
  font-size: 12px;
  height: 2em;
  justify-content: center;
  min-width: 4em;
  padding: 0 5px;
  transform: scale(0.5);
  transform-origin: 50% 100%;
  width: auto;
}

.my-tip-span::after {
  border-color: transparent;
  border-style: solid;
  border-top-color: rgb(88 109 125 / 80%);
  border-width: 5px 7px;
  bottom: calc(100%);
}

.my-tip-span:hover::before,
.my-tip-span:hover::after,
.my-tip-span.hover::before,
.my-tip-span.hover::after {
  opacity: 1;
  transform: scale(1);
}

/* tool tip */
</style>
