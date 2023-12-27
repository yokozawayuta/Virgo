function initTopCategoryMaker() {
    initTopCategory();

    initTopMaker();

};


//根据maker 显示 top category
function initTopCategory() {
    let datas = {
        //所有的类目 , 分市场
        categories: [
            [], [], [],
        ],
        //当前查看的level
        level: 1,
        //类目所有的等级
        levels: [1, 2, 3, 4, 5, 6, 7],
        //市场
        markets: [0, 1, 2],
        //是否加载 ， 默认不加载类目tree
        show: false,
        dataLoaded: false,
        makercd: 0,
        makernm: '',
        //用来缓存取过的数据  makercd-level : {data:{},form: JSON.stringify(this.computedForm) } 
        cache: {

        },
    };
    let computed = {
        checkedMarkets: function () {
            return window.formApp.markets;
        },
        //form
        computedForm: function () {
            let form = {
                startDate: this.startDate,
                endDate: this.endDate,
                makercd: this.makercd,
                level: this.level,
            };
            return form;
        },
        //选中的类目的key
        checkedKeys: function () {
            let keys = [
                [], [], []
            ];
            let categories = window.formApp.categories;
            for (let i = 0; i < categories.length; i++) {
                let category = categories[i];
                if (category.type != 0) {
                    continue;
                };
                let market = parseInt(category.market)
                if (keys[market] == undefined) {
                    keys[market] = [];
                }
                keys[market].push(category.key);
            };
            return keys;
        },
        startDate: function () {
            return formApp.startDate;
        },
        endDate: function () {
            return formApp.endDate;
        },
    };
    let methods = {
        getIconClass: function (market) {
            return window.categoryApp.getIconClass(market);
        },
        //类目变化
        changeCategoryHandler: function (category, key_chain, market, $event) {
            let _input = $event.currentTarget;
            let formApp = window.formApp;
            let categoryClone = JSON.parse(JSON.stringify(category));
            //这里替换cname(html标签)成text
            categoryClone.cname = categoryClone.real_name;
            if (_input.checked) {
                let result = formApp.addCategory(categoryClone);
                if (result == false) {
                    _input.checked = false;
                }
            } else {
                let key = category.key + '-' + category.market;
                formApp.deleteCategory(formApp.allCategoryKeys.indexOf(key));
            }
        },
        //切换level
        liClick: function (level) {
            this.level = level;
            this.updateCategory();
        },
        //ajax更新category
        updateCategory: function (forceUpdate) {
            var forceUpdate = arguments.length == 0 ? false : arguments[0];
            this.dataLoaded = false;
            //取消上一次的请求
            if (this.topCategoryRequest != undefined) {
                this.topCategoryRequest.abort();
            };
            //从缓存中取数据
            let cacheKey = this.makercd + '-' + this.level;
            dataCached = this.cache[cacheKey],
                formJson = JSON.stringify(this.computedForm);

            if (dataCached != undefined && dataCached['form'] == formJson && !forceUpdate) {
                this.categories = dataCached.categories;
                this.dataLoaded = true;
                return true;
            }

            let form = {
                markets: this.checkedMarkets,
            };
            let app = this;
            Object.assign(form, this.computedForm);

            this.topCategoryRequest = myAjax({
                url: '/statPro/report/GetTopCategory',
                data: form,
                success: function (data) {
                    if (data == null) {
                        return true;
                    }
                    //处理data 把categories的名字设置为category_chain的形式
                    let categoryApp = window.categoryApp;
                    data.forEach(function (categories) {
                        categories.forEach(function (v) {
                            v.real_name = v.cname;
                            v.cname = categoryApp.getCategoryNameChainHtml(v, v.cname_chain.length > 1);
                        });
                    });
                    if (data) {
                        app.dataLoaded = true;
                        app.categories = data;
                    };
                    //缓存数据
                    app.cache[cacheKey] = {
                        categories: data,
                        form: formJson,
                    };
                },
                error: function () {
                    jAlert(_params['errorMessage']);
                }
            });
        },
        // end updateCategory(){}
        // 对齐 swiper
        alignSwiper: function () {
            this.$el.querySelector('.category-list-container').swiperTo(0);
            this.$el.querySelector('.category-list-container').alignSwiper();
        },
        //移动swiper
        swiper: function (distance) {
            let _container = this.$el.querySelector('.category-list-container');
            _container.swiperTo(distance + _container.getX(), {
                frame: 30,
                useRaf: true,
            });
        },
    };

    let topCategoryApp = new Vue({
        el: '#top-category',
        data: datas,
        computed: computed,
        components: {
            'category-tree': CategoryTreeComponent,
        },
        methods: methods,
        mounted: function () {
            addSwiper.call(this);
        }
    });
    window.topCategoryApp = topCategoryApp;
}

/**
 * 给top category 添加swiper
 */
function addSwiper() {
    let _container = $(this.$el.querySelector('.category-list-container'));
    //添加swiper
    if (_params['isPc']) {
        _container.swiperAxis({
            //滚动的帧数
            clickFrame: 30,
            //滚动速度
            moveSpeed: function () {
                return _container.outerWidth() / 2;
            },
            fixLimit: function () {
                let correctMax = 0,
                    correctMin = Math.min(0, -_container[0].scrollWidth + _container.outerWidth());
                return {
                    minX: correctMin - 20,
                    maxX: correctMax + 20,
                    correctMax: correctMax,
                    correctMin: correctMin,
                };
            },
            onScroll: function () {
                return false;
            },
            animationLimit: function () { return 150 },
            resize: function () {
                return true;
            },
            onResize: function () {
                _container[0].swiperTo(0);
            },
            disabled: function () {
                return _container.outerWidth() >= _container[0].scrollWidth && _container[0].getX() == 0;
            },
            preventTouchDefault: false,//不阻止touch事件的默認行為
        });
    } else {
        _container.css({
            overflow: 'auto',
        })
    }
}

//根据category 显示 top maker
function initTopMaker() {

}