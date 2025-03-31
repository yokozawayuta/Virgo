function initTopCategoryMaker() {
    initTopCategory();

    initTopMaker();

};


// 根据maker 显示 top category
function initTopCategory() {
    const datas = {
        // 所有的类目 , 分市场
        categories: [
            [], [], [],
        ],
        // 当前查看的level
        level: 1,
        // 类目所有的等级
        levels: [1, 2, 3, 4, 5, 6, 7],
        // 市场
        markets: [0, 1, 2],
        // 是否加载 ， 默认不加载类目tree
        show: false,
        dataLoaded: false,
        makercd: 0,
        makernm: '',
        // 用来缓存取过的数据  makercd-level : {data:{},form: JSON.stringify(this.computedForm) }
        cache: {

        },
    };
    const computed = {
        checkedMarkets: function () {
            return window.formApp.markets;
        },
        // form
        computedForm: function () {
            const form = {
                startDate: this.startDate,
                endDate: this.endDate,
                makercd: this.makercd,
                level: this.level,
            };
            return form;
        },
        // 选中的类目的key
        checkedKeys: function () {
            const keys = [
                [], [], []
            ];
            const categories = window.formApp.categories;
            for (let i = 0; i < categories.length; i++) {
                const category = categories[i];
                if (category.type != 0) {
                    continue;
                };
                const market = parseInt(category.market)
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
    const methods = {
        getIconClass: function (market) {
            return window.categoryApp.getIconClass(market);
        },
        // 类目变化
        changeCategoryHandler: function (category, key_chain, market, $event) {
            const _input = $event.currentTarget;
            const formApp = window.formApp;
            const categoryClone = JSON.parse(JSON.stringify(category));
            // 这里替换cname(html标签)成text
            categoryClone.cname = categoryClone.real_name;
            if (_input.checked) {
                const result = formApp.addCategory(categoryClone);
                if (result == false) {
                    _input.checked = false;
                }
            } else {
                const key = category.key + '-' + category.market;
                formApp.deleteCategory(formApp.allCategoryKeys.indexOf(key));
            }
        },
        // 切换level
        liClick: function (level) {
            this.level = level;
            this.updateCategory();
        },
        // ajax更新category
        updateCategory: function (forceUpdate) {
            // TODO: get top category
            var forceUpdate = arguments.length == 0 ? false : arguments[0];
            this.dataLoaded = false;
            // 取消上一次的请求
            if (this.topCategoryRequest != undefined) {
                this.topCategoryRequest.abort();
            };
            // 从缓存中取数据
            const cacheKey = this.makercd + '-' + this.level;
            dataCached = this.cache[cacheKey],
                formJson = JSON.stringify(this.computedForm);

            if (dataCached !== undefined && dataCached.form === formJson && !forceUpdate) {
                this.categories = dataCached.categories;
                this.dataLoaded = true;
                return true;
            }

            const form = {
                markets: this.checkedMarkets,
            };
            const app = this;
            Object.assign(form, this.computedForm);
        },
        // end updateCategory(){}
        // 对齐 swiper
        alignSwiper: function () {
            this.$el.querySelector('.category-list-container').swiperTo(0);
            this.$el.querySelector('.category-list-container').alignSwiper();
        },
        // 移动swiper
        swiper: function (distance) {
            const _container = this.$el.querySelector('.category-list-container');
            _container.swiperTo(distance + _container.getX(), {
                frame: 30,
                useRaf: true,
            });
        },
    };

    const topCategoryApp = new Vue({
        el: '#top-category',
        data: datas,
        computed,
        components: {
            'category-tree': CategoryTreeComponent,
        },
        methods,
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
    const _container = $(this.$el.querySelector('.category-list-container'));
    // 添加swiper
    if (_params.isPc) {
        _container.swiperAxis({
            // 滚动的帧数
            clickFrame: 30,
            // 滚动速度
            moveSpeed: function () {
                return _container.outerWidth() / 2;
            },
            fixLimit: function () {
                const correctMax = 0,
                    correctMin = Math.min(0, -_container[0].scrollWidth + _container.outerWidth());
                return {
                    minX: correctMin - 20,
                    maxX: correctMax + 20,
                    correctMax,
                    correctMin,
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
            preventTouchDefault: false,// 不阻止touch事件的默認行為
        });
    } else {
        _container.css({
            overflow: 'auto',
        })
    }
}

// 根据category 显示 top maker
function initTopMaker() {

}
