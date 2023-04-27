/**
 * cloneDeep は「ディープコピー」をします。
 * 参照元はそのまま、分身させて処理をかけたい場合に使う。
 */
import { cloneDeep } from 'lodash'
/**
 * toRaw は reactive じゃなくする
 */
import { reactive, onMounted, watch, toRefs, ref, toRaw } from 'vue'
/**
  * useMixPagination({ here })
  * {}の中を引数を使う。
  options = {

    * 指定されたAPI通信を実行する。
    * 例えば getItemListTrack などの関数を指定できる
    * 必須。
    apiFunc,

    * true と false のページ境界。
    * 事前にデータを取得するか、しないかを指定できる。
    * また、最大何ページあるかを指定する
    * 例えば数字の 10 が入る。
    * 必須。
    step,

    * page と pageSize 以外のパラメータ。
    * URLの末尾から、あらかじめこれらの引数を参照して、代入しておく。
    * 必須。モール指定するためには market などを入れておく必要がある。
    params: {},

    * 何行ごとにページを分けるか？を指定している。
    * 初期値 20 が自動てセットされる。
    * なくても大丈夫。
    initPageSize: 20,

    * ページが何ページから始まるのか？を指定している。
    * 2ページ目から見たいケースがない。
    * 初期値 1 が自動でセットされる。
    * なくても大丈夫。
    initPage: 1,

    * ページごとに分割した結果を指定された関数で処理する
    * result 本体ではなく、複製された値に対して処理を行う。
    * なくても大丈夫。
    resultFunc: func
  }
  */
function useMixPagination(options) {
  /**
   * この配列の中身をコンポーネントに返す。
   */
  const state = reactive({
    /**
     * onMounted時に true になる。
     * 処理が終われば false になる。
     */
    loading: false,
    /**
     * result: tableData のように、
     * 関数の外から tableData が result として代入される。
     * 行数が多い場合、ページ用のサイズに分割される。
     */
    result: [],
    /**
     * el-pagination 20 を返している。
     */
    pageSize: options.initPageSize || 20,
    /**
     * curPage は current-page 現在のページの省略。
     * el-pagination に 1 を返している。
     * v-modelでバインディングされている。
     * ブラウザ操作で 2 に変わると、処理が再実行される。
     */
    curPage: options.initPage || 1,
    /**
     * APIから直接返ってくる値 total_num を代入する。
     * 途中で再取得して合計が減ったら、最後のページに移動する。
     */
    totalNum: 0,
    /**
     * APIから返ってきた値。
     */
    resData: {}
  })
  /**
   * APIから返って来る cur_page を入れます。
   */
  const oldPage = ref(0)
  /**
   * APIから返って来る list を入れます。
   */
  const totalData = ref([])
  /**
   * 「ここが最後のページ」というような状態を作ります。
   */
  let isTotalLessFlag = false

  /**
   * この配列をコンポーネントに返す。
   * curPage には 何ページを表示するのか？の数字が入ります。
   * 多分、1ページを表示したい場合 curPage は 0 です。
   * isFocusが true になる場合がありません。
   */
  const queryData = (curPage, isFocus) => {
    /**
     * 読込中の状態にします
     */
    state.loading = true
    /**
     * 引数から 10 を指定します。
     */
    const step = options.step
    /**
     * 9 * 20行 ＝ 180項目です。
     */
    let sliceFrom =
      /**
       * 三項演算子の結果に、20をかける。
       * %は余剰（割り算の整数の余り）を返すので
       * curPage が 10以下 なら 10を返します。
       * 余りがあれば（10-1）余りがなければ（10-1）、9 です。
       * 9*20=180です。
       */
      (curPage % step ? (curPage % step) - 1 : step - 1) * state.pageSize
    /**
     * もし
     * step の指定があり
     * APIから list が返ってきており
     * 整数（11/(10+1)+1）が
     * APIから返って来る cur_page（11） と等しい。かつ isFocus 以外
     * であれば（…？）
     */
    if (
      step &&
      totalData.value.length > 0 &&
      parseInt(curPage / (step + 1) + 1) === oldPage.value &&
      !isFocus
    ) {
      /**
       * （ページネーションを作らない）
       * NTableに返す結果は、
       * APIから返る list のインデックス 180〜200 番目です
       */
      state.result = totalData.value.slice(
        sliceFrom,
        sliceFrom + state.pageSize
      )
      /**
       * もしも引数に resultFunc が指定されていれば
       * result をディープコピーして、処理結果を result に返す
       */
      if (options.resultFunc) {
        const data = cloneDeep(state.result)
        state.result = options.resultFunc(data)
      }
      /**
       * 読込中を解除する
       */
      state.loading = false
    /**
     * もしそうでなければ、
     * MixPagination は事前にデータを取得します。
     */
    } else {
      /**
       * pagesize = 20
       * step = 10 なら
       * 200
       * そうでなければ 20
       */
      let handlePageSize = 0
      if (step) {
        handlePageSize = state.pageSize * step
      } else {
        handlePageSize = state.pageSize
      }
      /**
       * 引数に指定されている、例えば getItemListTrack をパラメータ付きで実行します。
       * see https://km.nint.jp/web/#/5/690037
       * page が1で、pagesize が20なら、list が20行返る、的な感じ。
       * params{} は、事前にURLから取っておく。APIによって使えるものが異なる。
       * （例）
       * market
       * shop_url
       * shop_title
       * track_type
       * sort_type
       * order_type
       */
      options
        .apiFunc({
          page: parseInt(curPage / (step + 1) + 1),
          page_size: handlePageSize,
          ...toRaw(options.params)
        })
        /**
         * 受け取ったデータが res に入る
         * mock /src/mock/index.js -> /api/shop/get-item-list-track
         */
        .then((res) => {
          if (res.data.code === 20000) {
            const resData = res.data.data
            if (resData?.list) {
              totalData.value = resData.list
            } else if (resData?.folder) {
              totalData.value = resData.folder
            }
            // totalData.value = resData.list
            state.resData = res.data.data
            /**
             * もし、現ページ10 × 20 が APIから着た合計数（200）以下の場合
             * curPageをそのまま el-pagination に返す
             */
            // もしも total_num がなかった場合。。
            if (resData?.total_num) {
              // nothing to do
            } else {
              resData.total_num = resData.folder.length
            }
            if (curPage * state.pageSize <= resData.total_num) {
              state.curPage = curPage
              /**
               * もしも、201より多かった場合
               */
            } else {
              /**
               * 数字が合わなかった場合は
               * 最後のページのフラグを立てる
               */
              if (state.curPage !== parseInt(resData.total_num / state.pageSize) + 1) {
                isTotalLessFlag = true
              }
              /**
               * 最後のページへ
               */
              state.curPage = parseInt(resData.total_num / state.pageSize) + 1
              // state.curPage = 1
              /**
               * 0 か、180を作っている
               */
              sliceFrom =
                /**
                 * 割った余り11/10 =1…1 があると 1-1 ×20 = 0
                 * 割った余りがなければ、10/10 = 1…0 、10-1 ×20 = 180
                 */
                (curPage % step ? (curPage % step) - 1 : step - 1) *
                state.pageSize
            }
            /**
             * 来た結果 list を分割する
             * slice(0,20)
             * または
             * slice(180,200)
             */
            state.result = totalData.value.slice(
              sliceFrom,
              sliceFrom + state.pageSize
            )
            /**
             * もしも引数に resultFunc が指定されていれば
             * result をディープコピーして、処理結果を result に返す
             */
            if (options.resultFunc) {
              const data = cloneDeep(state.result)
              state.result = options.resultFunc(data)
            }
            /**
             * 合計数 totalNum は APIから返ってきたものを使う
             * oldPage には APIから返って来た値を使う。
             */
            state.totalNum = resData.total_num
            oldPage.value = resData.cur_page
          }
        })
        /**
         * then の中身を処理した後に
         * 読込中を解除する。
         */
        .finally(() => {
          state.loading = false
        })
    }
  }
  /**
   * DomComplete 状態になったら
   * curPage = 1 を入れて上を実行する
   */
  onMounted(() => {
    queryData(1)
  })
  /**
   * ページ遷移ボタンを監視する
   */
  watch(
    () => state.curPage,
    (newVal) => {
      if (!isTotalLessFlag) {
        queryData(newVal)
      } else {
        isTotalLessFlag = false
      }
    }
  )
  /**
   * el-pagination の pageSizeを監視する
   */
  watch(
    () => state.pageSize,
    (newVal) => {
      queryData(newVal)
    }
  )

  return {
    ...toRefs(state),
    queryData
  }
}

export { useMixPagination }
