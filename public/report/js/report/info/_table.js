/**
 * 表格vue实例
 * tableApp
 */
function initInfoTable() {
    let watch = {
        datalist: function () {
            this.initDownload();
            if (window.infoApp.computedForm.salesOrNum == 1) {
                this.datalist.map(function (v) {
                    v.sales0s = v.sales0;
                    v.sales1s = v.sales1;
                    v.sales0 = v.num0;
                    v.sales1 = v.num1;
                    v.sum_sales = v.sum_num;
                });
            }
            //this.initPercentFilter(); 
            setTimeout(this.align);
        },
    };

    let computed = {
        checkResult: function () {
            let result = {
                flag: true,
                msg: '',
            };
            if (!this.dataLoaded) {
                result.flag = false;
                result.msg = _params['text']['msg']['loading'];
            } else if (this.datalist.length == 0 && this.dataLoaded) {
                result.flag = false;
                result.msg = _params['text']['msg']['nodata'];;
            }
            return result;
        },
        salesOrNum: function () {
            let text = '';
            let salesOrNum = window.infoApp.computedForm.salesOrNum;
            if (salesOrNum == 0) {
                text = '売上/千円';
            } else if (salesOrNum == 1) {
                text = '販売数/個'
            };
            return text;
        },
        dataLength: function () {
            return this.datalist.length;
        },
        //每个数据的类型
        dataTypes: function () {
            let dataTypes = {
                userCheckedMaker: [], //datalist中用户选中的maker
                userCheckedCategories: [],//datalist中用户选中的类目
                myMakers: [], //datalist中的我的maker
                competitionMakers: [],//datalist中的竞争maker
            };
            switch (parseInt(window.formApp.computedForm.page)) {
                case 0: // category
                    break;
                case 1: // maker
                    this.datalist.forEach(function (v, index) {
                        let makercd = (v.info && v.info.makercd) ? v.info.makercd : null;
                        switch (getMakerType(makercd)) {
                            case 0:
                                dataTypes.myMakers.push(index);
                                dataTypes.userCheckedMaker.push(index);
                                break;
                            case 1:
                                dataTypes.competitionMakers.push(index);
                                dataTypes.userCheckedMaker.push(index);
                                break;
                        };
                    });
                    break;
                case 2: // item
                    break;
            }
            return dataTypes;
        },
        //所有的日期区间 按照 "结束日期小的在前" 的 顺序 排序；
        dates: function () {
            if (this.dataAttr.dates == undefined) {
                return [];
            }
            let dates = this.dataAttr.dates.sort(function (a, b) {
                let aStart = new Date(a.startDate).getTime(), aEnd = new Date(a.endDate).getTime(),
                    bStart = new Date(b.startDate).getTime(), bEnd = new Date(b.endDate).getTime();
                return aEnd - bEnd;
            });
            return dates;
        },
        //表格thead name 显示什么文本
        theadName: function () {
            if (this.dataAttr.page == undefined) {
                return '';
            }
            $titles = ['ジャンル', 'メーカー', '商品'];
            return "TOP" + $titles[parseInt(this.dataAttr.page)];
        },
        maxGrowth: function () {
            let indexPercent;

            indexPercent = this.dataAttr.maxGrowth;

            //減去offset
            let offsetPercent = this.dataAttr.offsetGrowth['max'];
            return this.percentRound(indexPercent - offsetPercent);
        },
        minGrowth: function () {
            let minGrowthTrue;

            minGrowthTrue = this.dataAttr.offsetGrowth['min'] + this.dataAttr.minGrowth;

            return this.percentRound(minGrowthTrue);
        },
        maxShare: function () {
            let indexPercent = this.dataAttr.maxShare;
            //減去offset
            let offsetPercent = this.dataAttr.offsetShare['max'];
            return this.percentRound(indexPercent - offsetPercent);
        },
        minShare: function () {
            return this.percentRound(this.dataAttr.minShare + this.dataAttr.offsetShare['min']);
        },
        maxTotalShare: function () {
            let indexPercent = this.dataAttr.maxTotalShare;
            //減去offset
            let offsetPercent = this.dataAttr.offsetTotalShare['max'];
            return this.percentRound(indexPercent - offsetPercent)
        },
        minTotalShare: function () {
            return this.percentRound(this.dataAttr.minTotalShare + this.dataAttr.offsetTotalShare['min']);
        },
        dataLimit: function () {
            // return ( parseInt(this.dataAttr.page) == 0 && window.formApp.computedForm.makers.length == 0 ) ? 1 : 2;
            return (this.dataAttr && this.dataAttr.page == 0) ? 2 : 3;
        },
    };
    let methods = {
        isNull: window.isNull,
        render: function (reflow) {
            var reflow = arguments.length < 1 ? false : arguments[0];
            if (reflow || chartNeedRender.call(this)) {
                //this.align(0);
            }
        },
        /**
         * 表格对齐
         */
        align: function (delay) {
            var delay = arguments.length > 0 ? arguments[0] : 100;
            let $headTable = $("#table-1"), $bodyTable = $("#table-1-body");
            let $headers = $headTable.find("tr:eq(1) th"), $tds = $bodyTable.find("tr:eq(1) th");
            $bodyTable.parent().css({
                width: '100%',
                'overflow-y': 'hidden',
            });
            let _length = $tds.length;
            //let tempWidth = $bodyTable.find("tr:eq(1) th")[_length-1].getBoundingClientRect()['width'] + 'px';
            /* let _lastTd = $headTable.find("tr:eq(1) th")[_length-1];
            _lastTd.style.maxWidth = '4em';
            _lastTd.style.minWidth = '4em'; */
            setTimeout(function () {
                $tds.each(function (index) {
                    var width = $headers[index].getBoundingClientRect()['width'] + 'px';
                    this.style.maxWidth = width;
                    this.style.minWidth = width;
                });
                $bodyTable[0].style.transform = new Matrix(1, 0, 0, 1, 0, -$bodyTable.children('thead')[0].getBoundingClientRect().height).toString();
                if (window.getExplorer() == 'Safari') {

                    $bodyTable.parent().css({
                        width: $('#table-1')[0].scrollWidth,
                        'overflow-y': 'auto'
                    });;
                } else {
                    $bodyTable.parent().css({
                        width: $bodyTable.outerWidth(),
                        'overflow-y': 'auto',
                    });;
                }

                /* let _length = $tds.length;
                let tempWidth = $bodyTable.find("tr:eq(1) th")[_length-1].getBoundingClientRect()['width'] + 'px';
                let _lastTd = $headTable.find("tr:eq(1) th")[_length-1];
                _lastTd.style.maxWidth = tempWidth;
                _lastTd.style.minWidth = tempWidth;
                $tds.each(function(index){
                    var width = $headers[index].getBoundingClientRect()['width'] + 'px';
                    this.style.maxWidth = width;
                    this.style.minWidth = width;
                }); */
            }, delay);

        },
        /**
         * focus时选中文本
         */
        selectAllText: function ($event) {
            let target = $event.currentTarget;
            if (document.activeElement == target) {
                return true;
            }
            setTimeout(function () {
                selectAll();
            }, 0);
            function selectAll() {
                let selection = window.getSelection();
                selection.removeAllRanges();
                let range = new Range();
                range.selectNodeContents(target);
                selection.addRange(range);
            }
        },
        /**
         *percent filter 添加监听
        */
        /* initPercentFilter:function(){
            $("#table-1 .bar-th ").each(function(index){
                let _this = $(this);
                window.charts.table.alignPercentDom(_this,index,'both');
                     //监听
                let _maxPointer = _this.children(".max-percent-pointer:not(.min-percent-pointer)"),
                    _minPointer = _this.children('.min-percent-pointer'),
                    _rangeBarContainer = _this.children('.percent-bar-container');
                window.charts.table.listenDragPercent(index,{currentTarget:_maxPointer},'max');
                window.charts.table.listenDragPercent(index,{currentTarget:_rangeBarContainer},'both');
                window.charts.table.listenDragPercent(index,{currentTarget:_minPointer},'min');
            });
        }, */
        //獲取data name
        getDataName: function (data, index) {
            if (data == undefined || data == null) {
                return '';
            };
            if (index >= (this.datalist.length - this.dataLimit)) {
                return data.name;
            }
            let name = data.name;
            switch (parseInt(this.dataAttr.page)) {
                case 0: // category
                    if (data.info == undefined || data.info == null) {
                        break;
                    }
                    let key = data.info.cid + '-' + data.info.market;
                    window.formApp.computedForm.categories.forEach(function (v) {
                        let compareKey = v.cid + '-' + (v.type == 0 ? v.market : '-1');
                        if (key == compareKey) {
                            name = window.formApp.getCategoryHtml(v, true)
                            return false;
                        }
                    });

                    break;
                case 1: // maker
                    name = data.name ? data.name : (data.info ? data.info.makercd : '');
                    break;
                case 2: // item
                    if (data.info == undefined || data.info == null) {
                        break;
                    }
                    let url = data.name == "" ? '商品URL' : data.name;
                    url = url.length > 80 ? (url.slice(0, 80) + '...') : url;
                    name = "<i class='ic ic-link'></i>" + url;
                    break;
            }
            return name;
        },
        //计算属性方式调用函数会出现重复调用的bug，待修复
        trNeedShow: function (data, index) {
            if ((this.datalist.length - index) <= this.dataLimit) {
                if ((this.datalist.length - index) == this.dataLimit && window.formApp.computedForm.page == 2) {
                    let sumsales0 = 0;
                    let sumsales1 = 0;
                    let sumnum0 = 0;
                    let sumnum1 = 0;
                    for (let i = 0; i < index; i++) {
                        if ($.inArray(i + 1, window.formApp.checkedRk) >= 0) {
                            if (window.infoApp.computedForm.salesOrNum == 1) {
                                sumsales0 += this.datalist[i].salesy0 ? parseFloat(this.datalist[i].salesy0) : 0;
                                sumsales1 += this.datalist[i].salesy1 ? parseFloat(this.datalist[i].salesy1) : 0;
                                sumnum0 += parseFloat(this.datalist[i].num0.replace(/,/g, ''));
                                sumnum1 += parseFloat(this.datalist[i].num1.replace(/,/g, ''));
                            } else {
                                sumsales0 += parseFloat(this.datalist[i].salesy0);
                                sumsales1 += parseFloat(this.datalist[i].salesy1);
                                sumnum0 += parseFloat(this.datalist[i].num0.replace(/,/g, ''));
                                sumnum1 += parseFloat(this.datalist[i].num1.replace(/,/g, ''));
                            }
                        }
                    }
                    if (window.infoApp.computedForm.salesOrNum == 1) {
                        this.datalist[index].sales0 = sumnum0 ? sumnum0.toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') : 0;
                        this.datalist[index].sales1 = sumnum1 ? sumnum1.toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') : 0;
                        this.datalist[index].sum_sales = (sumnum0 + sumnum1) ? (sumnum0 + sumnum1).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') : 0;
                        this.datalist[index].price0 = sumnum0 ? (sumnum0 == 0 ? 0 : Math.round(sumsales0 / sumnum0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')) : 0;
                        this.datalist[index].price1 = sumnum1 ? (sumnum1 == 0 ? 0 : Math.round(sumsales1 / sumnum1).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')) : 0;
                    } else {
                        this.datalist[index].sales0 = sumsales0 ? Math.round(sumsales0 / 1000).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') : 0;
                        this.datalist[index].sales1 = sumsales1 ? Math.round(sumsales1 / 1000).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') : 0;
                        sumsales1 = sumsales1 ? sumsales1 : 0;
                        this.datalist[index].sum_sales = (sumsales0 + sumsales1) ? Math.round((sumsales0 + sumsales1) / 1000).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') : 0;
                        this.datalist[index].price0 = sumnum0 ? (sumnum0 == 0 ? 0 : Math.round(sumsales0 / sumnum0).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')) : 0;
                        this.datalist[index].price1 = sumnum1 ? (sumnum1 == 0 ? 0 : Math.round(sumsales1 / sumnum1).toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')) : 0;
                    }
                }
                return true;
            };
            if ($.inArray(index + 1, window.formApp.checkedRk) < 0 && window.formApp.computedForm.page == 2) {
                return false;
            }
            if (window.formApp.computedForm.page == 2) {
                let tempTotalshare = 0;
                for (let i = 0; i <= index; i++) {
                    if ($.inArray(i + 1, window.formApp.checkedRk) >= 0) {
                        tempTotalshare += this.datalist[i].ori_share;
                    }
                }
                this.datalist[index].total_share = (Math.round(tempTotalshare * 10000) / 100).toFixed(2) + '%';
            }
            let growth = data.growth_0 == null ? null : parseFloat(data.growth_0.replace(/[%]/g, '')),
                totalShare = data.total_share == null ? null : parseFloat(data.total_share.replace(/[-,%]/g, '')),
                share = data.share == null ? null : parseFloat(data.share.replace(/[-,%]/g, ''));
            return (this.dates.length <= 1 || data.growth_0 == null || (growth <= this.maxGrowth && growth >= this.minGrowth)) //限制增长率
                && totalShare <= this.maxTotalShare && totalShare >= this.minTotalShare //限制累计增长率
                && share <= this.maxShare && share >= this.minShare;//限制share
        },
        getDateText: function (data) {
            let start = new Date(data.startDate), end = new Date(data.endDate);
            //Date.prototype.Format 定义在myDatepicker.js里
            return start.Format('yy-mm') + "~" + end.Format("yy-mm");
        },
        //根据share获取bar长度
        getBarWidth: function (share, maxPercent, minPercent) {
            var maxPercent = arguments.length <= 1 ? 100 : arguments[1];
            var minPercent = arguments.length <= 2 ? 0 : arguments[2];
            share = Math.abs(parseFloat(share.replace(/[-,%]/g, '')) - minPercent);
            if (maxPercent == 0) {
                return "100%";
            }
            return share * 100 / maxPercent + '%';
        },
        percentRound: function (a) {
            return Math.round(a * 100) / 100;
        },
        //小数最多保留offset位小数 limitMin:返回的值的绝对值最小为Math.pow(10,-offset);
        percentCeil: function (a, offset) {
            if (a == 0) {
                return 0;
            };
            var offset = arguments.length > 1 ? arguments[1] : 4;
            let multiplier = Math.pow(10, offset);
            if (a >= 0) {
                result = Math.ceil(a * multiplier) / multiplier;
            } else {
                result = Math.floor(a * multiplier) / multiplier;
            }
            return result;
        },
        //显示放大的图片
        showScaleImage: function ($event) {
            let _target = $($event.currentTarget);
            if (this.imageTipContainer == undefined) {
                this.imageTipContainer = $("<div></div>");
                this.imageTipContent = $("<div class='item-image-container loading' style='width:120px;height:120px;border:none'><img></div>");
            }
            //2020/12/15
            if (_target[0].jTip != undefined) {
                return true;
            }
            let _container = this.imageTipContainer, _content = this.imageTipContent;
            let src = _target.attr('src');
            src = src.replace(/fitin\=\d+\:\d+/, 'fitin=128:128');
            let _parent = $("#table-1-container");
            _content.children('img').attr('src', src)
            _target[0].jTip = _target.jTip(_content, {
                parent: _parent,
                theme: 'white',
                inheritContainer: _container,
                align: 'bottom',
                showDelay: 500,
                hideDelay: 200,
                mouseover: function () {
                    _content.children('img').attr('src', "");
                    requestAnimationFrame(function () {
                        _content.children('img').attr('src', src);
                    });
                },
                containerCss: function (css) {
                    return {
                        left: _target.offset()['left'] - _parent.offset()['left'] + _parent.scrollLeft(),
                        top: _target.offset()['top'] - _parent.offset()['top'] + _parent.scrollTop(),
                        padding: 0,
                        opacity: 1,
                    }
                },
                angleCss: function (css) {
                    return { display: 'none' };
                }
            });
            _target[0].jTip.show().align(0);
        },
        //显示全名
        showNameTip: function (data, $event) {
            let _target = $($event.currentTarget);
            let _parent = $("#table-1-body").parent();
            if (this.nameTipContianer == undefined) {
                this.nameTipContianer = $("<div style='width:220px;white-space:normal;padding:5px;font-size:12px'></div>");
                this.nameTipContent = $("<div style=''></div>");
            };
            // 2020/12/15
            if (_target[0].jTip != undefined) {
                return true;
            }
            let _container = this.nameTipContianer;
            let _content = this.nameTipContent;
            let innerHtml = window.formApp.computedForm.page == 2 ? data.name : _target.html();
            if (innerHtml == '') {
                return true;
            }
            _target[0].jTip = _target.jTip(_content.html(innerHtml), {
                inheritContainer: _container,
                parent: _parent,
                showDelay: 500,
                hideDelay: 300,
                mouseover: function () {
                    let innerHtml = window.formApp.computedForm.page == 2 ? data.name : _target.html();
                    _content.html(innerHtml);
                    return innerHtml != '' && _target.is(":visible");
                },
                containerCss: function (css) {
                    let config = {};
                    if ((_target.offset()['top'] - _parent.offset()['top']) <= (_container.outerHeight())) {
                        config = {
                            top: css['top'] + _target.outerHeight() + 20,
                            transform: 'none',
                        }
                    };
                    return Object.assign({
                        left: _target.offset()['left'] - _parent.offset()['left'],
                        borderColor: 'transparent',
                        top: css['top'] - 10,
                    }, config);

                },
                angleCss: function (css) {
                    let config = {};
                    if ((_target.offset()['top'] - _parent.offset()['top']) <= (_container.outerHeight())) {
                        config = {
                            top: '-16px',
                            borderColor: "transparent transparent rgb(0, 0, 0) transparent",
                        }
                    }
                    return Object.assign({
                        left: 20,
                    }, config);
                }
            });
            _target[0].jTip.show();
        },
        clearTips: function () {
            $('a.item-name-container').each(function () {
                this.jTip = undefined;
            });
            $('div.item-image-container img').each(function () {
                this.jTip = undefined;
            });
        },
        //排序相关方法
        sortBySale: function (index) {
            //page是类型，类目分析2个累计，其他3个累计
            //类目，maker分析2个累计，商品3个累计2020/11/26
            //节省空间直接使用默认的浅拷贝对datalist操作
            this.priceFlag = -1;
            this.percentFlag = -1;
            this.sumFlag = -1;
            let temp2 = null;
            if (this.dataAttr.page > 1) {
                temp2 = this.datalist.pop();
            }
            let temp1 = this.datalist.pop();
            let temp0 = this.datalist.pop();
            if (this.salesFlag <= 0) {
                this.datalist.sort((a, b) => (Thous2Int(a['sales' + index]) - Thous2Int(b['sales' + index])));
                this.salesFlag = 1;
            } else {
                this.datalist.sort((a, b) => (Thous2Int(b['sales' + index]) - Thous2Int(a['sales' + index])));
                this.salesFlag = 0;
            }
            this.datalist.push(temp0);
            this.datalist.push(temp1);
            if (this.dataAttr.page > 1) {
                this.datalist.push(temp2);
            }
            this.clearTips();
        },
        sortByPrice: function (index) {
            this.sumFlag = -1;
            this.percentFlag = -1;
            this.salesFlag = -1;
            let temp2 = null;
            if (this.dataAttr.page > 1) {
                temp2 = this.datalist.pop();
            }
            let temp1 = this.datalist.pop();
            let temp0 = this.datalist.pop();
            if (this.priceFlag <= 0) {
                this.datalist.sort((a, b) => (Thous2Int(a['price' + index]) - Thous2Int(b['price' + index])));
                this.priceFlag = 1;
            } else {
                this.datalist.sort((a, b) => (Thous2Int(b['price' + index]) - Thous2Int(a['price' + index])));
                this.priceFlag = 0;
            }
            this.datalist.push(temp0);
            this.datalist.push(temp1);
            if (this.dataAttr.page > 1) {
                this.datalist.push(temp2);
            }
            this.clearTips();
        },
        sortByPercent: function (type) {
            this.sumFlag = -1;
            this.salesFlag = -1;
            let temp2 = null;
            if (this.dataAttr.page > 1) {
                temp2 = this.datalist.pop();
            }
            let temp1 = this.datalist.pop();
            let temp0 = this.datalist.pop();
            if (this.percentFlag <= 0) {
                switch (type) {
                    case 0:
                        this.datalist.sort((a, b) => (Percent2Float(a['growth_0']) - Percent2Float(b['growth_0'])));
                        break;
                    case 1:
                        this.datalist.sort((a, b) => (Percent2Float(a['share']) - Percent2Float(b['share'])));
                        break;
                    case 2:
                        this.datalist.sort((a, b) => (Percent2Float(a['share']) - Percent2Float(b['share'])));
                        break;
                }
                this.percentFlag = 1;
            } else {
                switch (type) {
                    case 0:
                        this.datalist.sort((a, b) => (Percent2Float(b['growth_0']) - Percent2Float(a['growth_0'])));
                        break;
                    case 1:
                        this.datalist.sort((a, b) => (Percent2Float(b['share']) - Percent2Float(a['share'])));
                        break;
                    case 2:
                        this.datalist.sort((a, b) => (Percent2Float(b['share']) - Percent2Float(a['share'])));
                        break;
                }
                this.percentFlag = 0;
            }
            this.datalist.push(temp0);
            this.datalist.push(temp1);
            if (this.dataAttr.page > 1) {
                this.datalist.push(temp2);
            }
            this.clearTips();
        },
        sortBySum: function () {
            this.percentFlag = -1;
            this.priceFlag = -1;
            this.salesFlag = -1;
            let temp2 = null;
            if (this.dataAttr.page > 1) {
                temp2 = this.datalist.pop();
            }
            let temp1 = this.datalist.pop();
            let temp0 = this.datalist.pop();
            if (this.sumFlag <= 0) {
                this.datalist.sort((a, b) => (Thous2Int(a['sum_sales']) - Thous2Int(b['sum_sales'])));
                this.sumFlag = 1;
            } else {
                this.datalist.sort((a, b) => (Thous2Int(b['sum_sales']) - Thous2Int(a['sum_sales'])));
                this.sumFlag = 0;
            }
            this.datalist.push(temp0);
            this.datalist.push(temp1);
            if (this.dataAttr.page > 1) {
                this.datalist.push(temp2);
            }
            this.clearTips();
        },
        //修改最大值 
        /* listenDragPercent:function(type,$event,maxOrmin){
            let _target = $($event.currentTarget);
            if(_target[0].myGrabListen != undefined){
                return true;
            };
            var maxOrmin = arguments.length<=2 ? 'max' : maxOrmin;
            let offsetKeyNames = ['offsetGrowth','offsetTotalShare','offsetShare'];
            let maxKeyNames = ['maxGrowth','maxTotalShare','maxShare'];
            let minKeyNames = ['minGrowth','minTotalShare','minShare'];
            let offsetKey = offsetKeyNames[type],
                maxKey = maxKeyNames[type],
                minKey = minKeyNames[type];
            _target[0].myGrabListen = true; */
        //拖拽
        /* _target.myDrag({
            moveTarget:$("#table-container-1"),
            start:function(e){
                e.stopPropagation();
                _target.addClass('dragging');
                let _span = _target.children('.percent-edit-span');
                if(e.target == _span[0]){
                    window.charts.table.selectAllText({currentTarget:_span[0]});
                    return false;
                }

            },
            move:function(e){
                e.stopPropagation();
                e.preventDefault();
                let _bar = $(".percent-bar-container:visible");

                if(_bar.length == 0){
                    _bar = $(".percent-bar-container");
                };
                let tableVue = window.charts.table; */
        //console.log(minKey,maxKey,'keys');
        /* let maxPercent = tableVue.dataAttr[maxKey];
        let minPercent = tableVue.dataAttr[minKey]; */
        //console.log(minPercent,maxPercent,'percent');
        //console.log(window.charts.table.dataAttr.minGrowth,window.charts.table.dataAttr.maxGrowth,'truePercent');
        /* let offsetMin = tableVue.percentCeil(
            tableVue.dataAttr[offsetKey]['min'] +
            (maxPercent - minPercent) *  e.myDragX / _bar.outerWidth() 
        );
        let offsetMax = tableVue.percentCeil(
            tableVue.dataAttr[offsetKey]['max'] -
            (maxPercent - minPercent) *  e.myDragX / _bar.outerWidth() 
        );
        let offsetNumMax = maxPercent - offsetMax;
        let offsetNumMin = minPercent + offsetMin;
        console.log(offsetNumMax,offsetNumMin,'be'); */
        /* offsetMax = Math.min((offsetNumMax-offsetNumMin), offsetMax);
        offsetMin = Math.min(offsetMax,offsetMin);
        console.log(offsetMax,offsetMin,'af'); */
        //console.log(offsetMin,offsetMax,'offset');
        //设置 offset
        /* switch(maxOrmin){
            case 'min':
                tableVue.dataAttr[offsetKey]['min'] = Math.min((maxPercent - minPercent - offsetMax),Math.max(0,offsetMin));
                break;
            case 'max':
                tableVue.dataAttr[offsetKey]['max'] = Math.min((maxPercent - minPercent - offsetMin),Math.max(0,offsetMax));
                break;
            case 'both':
                if(offsetMax < 0){
                    offsetMax = 0 ;
                    offsetMin = parseInt( tableVue.dataAttr[offsetKey]['min']*100 + tableVue.dataAttr[offsetKey]['max']*100 ) / 100;
                }else if(offsetMin < 0){
                    offsetMin = 0 ;
                    offsetMax = parseInt(tableVue.dataAttr[offsetKey]['min']*100 + tableVue.dataAttr[offsetKey]['max']*100) / 100;
                };
                tableVue.dataAttr[offsetKey]['min'] = Math.min((maxPercent - minPercent),Math.max(0,offsetMin));
                tableVue.dataAttr[offsetKey]['max'] = Math.min((maxPercent - minPercent),Math.max(0,offsetMax));
                break;
        }; */
        //生成DOM样式
        /*              tableVue.alignPercentDom(_target.parent(),type,maxOrmin);
                 },
                 end:function(e){
                     _target.removeClass('dragging');
                 },
             });
         }, */
        //用戶手動輸入了一個值
        offsetInput: function (type, $event, maxOrmin) {
            var maxOrmin = arguments.length <= 2 ? 'max' : maxOrmin;
            let keyNames = ['offsetGrowth', 'offsetTotalShare', 'offsetShare'];
            let maxKeyNames = ['maxGrowth', 'maxTotalShare', 'maxShare'];
            let minKeyNames = ['minGrowth', 'minTotalShare', 'minShare'];
            let key = keyNames[type],
                maxKey = maxKeyNames[type],
                minKey = minKeyNames[type],
                _target = $($event.currentTarget);
            let offsetNumber = parseFloat(_target.text().replace(/[^\d\.\-]/g, ''));
            let offsetNumberMin = parseFloat(_target.text().replace(/[^\d\.\-]/g, ''));
            if (Object.is(offsetNumber, NaN)) {
                jBottomAlert('英数字を入力してください。', { theme: 'danger', position: 'top' });
                return true;
            };
            let maxPercent = this.dataAttr[maxKey];
            let minPercent = this.dataAttr[minKey];
            //console.log(maxPercent, minPercent, 'all');
            offsetNumberMin = Math.min(Math.max(this.dataAttr[minKey], offsetNumberMin), this.dataAttr[maxKey] - this.dataAttr[key]['max']);
            offsetNumber = Math.max(Math.min(this.dataAttr[maxKey], offsetNumber), this.dataAttr[minKey] + this.dataAttr[key]['min']);
            //console.log(_target);
            //console.log(offsetNumber,maxPercent,1);
            //console.log(offsetNumberMin,minPercent,2);
            if (_target.parent(".min-percent-pointer").length > 0) {
                //console.log('min',offsetNumberMin);
                _target.text(offsetNumberMin);
            } else {
                //console.log('max',offsetNumber);
                _target.text(offsetNumber);
            }

            if (_target.parent(".min-percent-pointer").length > 0) {
                this.dataAttr[key]['min'] = offsetNumberMin - minPercent;
            } else {
                this.dataAttr[key]['max'] = maxPercent - offsetNumber;
            };
            this.alignPercentDom(_target.parent().parent(), type, 'both');
        },
        //根据max min 对齐 percent dom
        alignPercentDom: function (_container, type, maxOrmin) {
            //console.log('alignIN');
            let _bar = $(".percent-bar-container:visible");

            if (_bar.length == 0) {
                _bar = $(".percent-bar-container");
            };
            var maxOrmin = arguments.length < 3 ? 'both' : arguments[2];
            let offsetKeyNames = ['offsetGrowth', 'offsetTotalShare', 'offsetShare'];
            let maxKeyNames = ['maxGrowth', 'maxTotalShare', 'maxShare'];
            let minKeyNames = ['minGrowth', 'minTotalShare', 'minShare'];
            let offsetKey = offsetKeyNames[type],
                maxKey = maxKeyNames[type],
                minKey = minKeyNames[type];
            let _maxPointer = _container.children(".max-percent-pointer:not(.min-percent-pointer)"),
                _minPointer = _container.children(".min-percent-pointer"),
                _rangeBar = _container.children(".percent-bar-container").children(".percent-bar");
            let offsetMax = this.dataAttr[offsetKey]['max'], offsetMin = this.dataAttr[offsetKey]['min'];
            let maxPercent = this.dataAttr[maxKey];
            let minPercent = this.dataAttr[minKey];
            //console.log(offsetMax,offsetMin,3);
            switch (maxOrmin) {
                case 'both':
                    _maxPointer.css('transform', 'matrix(1,0,0,1,-' + (_bar.outerWidth() * offsetMax / (maxPercent - minPercent)) + ',0)')
                        .children(".percent-edit-span").text(this.percentRound(maxPercent - offsetMax));
                    _minPointer.css('transform', 'matrix(1,0,0,1,' + (_bar.outerWidth() * offsetMin / (maxPercent - minPercent)) + ',0)')
                        .children(".percent-edit-span").text(this.percentRound(minPercent + offsetMin));
                    break;
                case 'max':
                    _maxPointer.css('transform', 'matrix(1,0,0,1,-' + (_bar.outerWidth() * offsetMax / (maxPercent - minPercent)) + ',0)')
                        .children(".percent-edit-span").text(this.percentRound(maxPercent - offsetMax));
                    break;
                case 'min':
                    _minPointer.css('transform', 'matrix(1,0,0,1,' + (_bar.outerWidth() * offsetMin / (maxPercent - minPercent)) + ',0)')
                        .children(".percent-edit-span").text(this.percentRound(minPercent + offsetMin));
                    break;
                default:
                    break;
            };
            //修改rangeBar的宽度
            _rangeBar.css('transform', 'matrix(1,0,0,1,' + (_bar.outerWidth() * offsetMin / (maxPercent - minPercent)) + ',0)');
            _rangeBar.width(100 * (maxPercent - minPercent - offsetMax - offsetMin) / (maxPercent - minPercent) + '%');
        },
        initDownload: function () {
            $('#table-download').hide();
            let page = window.infoApp.page;
            let dates = window.infoApp.computedForm.dates;
            let header = {};
            let list = JSON.parse(JSON.stringify(this.datalist));
            let body = Array();
            let xlsxArr = Array();
            let mergeArr = [];
            let head0 = [];
            let tmphead = [];
            if (list.length == 0) {
                return;
            }
            let nArr = ['ジャンル', 'メーカー', '商品'];
            let theadName = nArr[page] + '名';
            if (dates.length == 1) {
                if (page != 2) {
                    header = { rk: 'ランク', shop_type: 'モール', name: theadName, sales0: ('売上/千円' + this.getDateText(dates[0])), num0: ('販売数/個' + this.getDateText(dates[0])), price0: ('平均価格/円' + this.getDateText(dates[0])), share: 'シェア', total_share: '累積シェア', sum_sales: '売上総計', sum_num: '販売数総計' };
                    head0 = ['', null, null, '売上/千円', '販売数/個', '平均価格/円', null, null, null, null];
                    tmphead = ['ランク', 'モール', theadName, ('売上/千円' + this.getDateText(dates[0])), ('販売数/個' + this.getDateText(dates[0])), ('平均価格/円' + this.getDateText(dates[0])), 'シェア', '累積シェア', '売上総計', '販売数総計'];
                } else {
                    header = { rk: 'ランク', shop_type: 'モール', name: theadName, makernm: 'メーカー', shopnm: 'ショップ名', jan: 'JAN', asin: 'ASIN', item_url: '商品URL', img_url: '画像URL', sales0: ('売上/千円' + this.getDateText(dates[0])), num0: ('販売数/個' + this.getDateText(dates[0])), price0: ('平均価格/円' + this.getDateText(dates[0])), share: 'シェア', total_share: '累積シェア', sum_sales: '売上総計', sum_num: '販売数総計' };
                    head0 = ['', null, null, null, null, null, null, null, '売上/千円', '販売数/個', '平均価格/円', null, null, null, null];
                    tmphead = ['ランク', 'モール', theadName, 'メーカー', 'ショップ名', 'JAN', 'ASIN', '商品URL', '画像URL', ('売上/千円' + this.getDateText(dates[0])), ('販売数/個' + this.getDateText(dates[0])), ('平均価格/円' + this.getDateText(dates[0])), 'シェア', '累積シェア', '売上総計', '販売数総計'];
                }
            } else {
                if (page != 2) {
                    header = { rk: 'ランク', shop_type: 'モール', name: theadName, sales0: ('売上/千円' + this.getDateText(dates[0])), sales1: ('売上/千円' + this.getDateText(dates[1])), num0: ('販売数/個' + this.getDateText(dates[0])), num1: ('販売数/個' + this.getDateText(dates[1])), price0: ('平均価格/円' + this.getDateText(dates[0])), price1: ('平均価格/円' + this.getDateText(dates[1])), growth_0: '成長率', share: 'シェア', total_share: '累積シェア', sum_sales: '売上総計', sum_num: '販売数総計' };
                    head0 = ['', null, null, '売上/千円', null, '販売数/個', null, '平均価格/円', null, null, null, null, null, null];
                    tmphead = ['ランク', 'モール', theadName, ('売上/千円' + this.getDateText(dates[0])), ('売上/千円' + this.getDateText(dates[1])), ('販売数/個' + this.getDateText(dates[0])), ('販売数/個' + this.getDateText(dates[1])), ('平均価格/円' + this.getDateText(dates[0])), ('平均価格/円' + this.getDateText(dates[1])), '成長率', 'シェア', '累積シェア', '売上総計', '販売数総計'];
                    mergeArr = [
                        { s: { r: 0, c: 2 }, e: { r: 0, c: 3 } },
                        { s: { r: 0, c: 4 }, e: { r: 0, c: 5 } },
                        { s: { r: 0, c: 6 }, e: { r: 0, c: 7 } },
                    ];
                } else {
                    header = { rk: 'ランク', shop_type: 'モール', name: theadName, makernm: 'メーカー', shopnm: 'ショップ名', jan: 'JAN', asin: 'ASIN', item_url: '商品URL', img_url: '画像URL', sales0: ('売上/千円' + this.getDateText(dates[0])), sales1: ('売上/千円' + this.getDateText(dates[1])), num0: ('販売数/個' + this.getDateText(dates[0])), num1: ('販売数/個' + this.getDateText(dates[1])), price0: ('平均価格/円' + this.getDateText(dates[0])), price1: ('平均価格/円' + this.getDateText(dates[1])), growth_0: '成長率', share: 'シェア', total_share: '累積シェア', sum_sales: '売上総計', sum_num: '販売数総計' };
                    head0 = ['', null, null, null, null, null, null, null, '売上/千円', null, '販売数/個', null, '平均価格/円', null, null, null, null, null, null];
                    tmphead = ['ランク', 'モール', theadName, 'メーカー', 'ショップ名', 'JAN', 'ASIN', '商品URL', '画像URL', ('売上/千円' + this.getDateText(dates[0])), ('売上/千円' + this.getDateText(dates[1])), ('販売数/個' + this.getDateText(dates[0])), ('販売数/個' + this.getDateText(dates[1])), ('平均価格/円' + this.getDateText(dates[0])), ('平均価格/円' + this.getDateText(dates[1])), '成長率', 'シェア', '累積シェア', '売上総計', '販売数総計'];
                    mergeArr = [
                        { s: { r: 0, c: 1 }, e: { r: 0, c: 4 } },
                        { s: { r: 0, c: 5 }, e: { r: 0, c: 6 } },
                        { s: { r: 0, c: 7 }, e: { r: 0, c: 8 } },
                        { s: { r: 0, c: 9 }, e: { r: 0, c: 10 } },
                    ];
                }
            }
            //xlsxArr.push(head0);
            xlsxArr.push(tmphead);

            for (var i = 0; i < list.length; i++) {
                let temp = {
                    rk: i + 1,
                    shop_type: list[i].info == undefined ? '' : list[i].info.shop_type,
                    name: list[i]['name'].replace(/,/g, ''),
                    sales0: Math.round(list[i]['salesy0'] / 1000),
                    num0: Thous2Int(list[i]['num0']),
                    price0: Thous2Int(list[i]['price0']),
                    share: list[i]['share'] == undefined ? '' : list[i]['share'],
                    total_share: list[i]['total_share'] == undefined ? '' : list[i]['total_share'],
                    sum_sales: Thous2Int(list[i]['sum_sales']),
                    sum_num: Thous2Int(list[i]['sum_num']),
                }
                if (dates.length > 1) {
                    temp['sales1'] = Math.round(list[i]['salesy1'] / 1000);
                    temp['num1'] = Thous2Int(list[i]['num1']);
                    temp['price1'] = Thous2Int(list[i]['price1']);
                    temp['growth_0'] = list[i].info == undefined ? '' : (list[i]['growth_0'] == null ? '' : list[i]['growth_0']);
                }
                if (page == 2) {
                    temp['makernm'] = list[i].info == undefined ? '' : list[i].info.makernm;
                    temp['shopnm'] = list[i].info == undefined ? '' : list[i].info.shop_title;
                    temp['jan'] = list[i].info == undefined ? '' : list[i].info.jan;
                    temp['asin'] = list[i].info == undefined ? '' : list[i].info.asin;
                    temp['item_url'] = list[i].info == undefined ? '' : list[i].info.item_url;
                    temp['img_url'] = list[i].info == undefined ? '' : list[i].info.img_url;
                }
                body.push(temp);

                //xlsx的处理
                let temp2 = [i + 1, list[i].info == undefined ? '' : list[i].info.shop_type, list[i]['name'].replace(/,/g, '')];
                if (page == 2) {
                    temp2.push(list[i].info == undefined ? '' : list[i].info.makernm);
                    temp2.push(list[i].info == undefined ? '' : list[i].info.shop_title);
                    temp2.push(list[i].info == undefined ? '' : list[i].info.jan);
                    temp2.push(list[i].info == undefined ? '' : list[i].info.asin);
                    temp2.push(list[i].info == undefined ? '' : list[i].info.item_url);
                    temp2.push(list[i].info == undefined ? '' : list[i].info.img_url);

                }
                temp2.push(Math.round(list[i]['salesy0'] / 1000));
                if (dates.length > 1) {
                    temp2.push(Math.round(list[i]['salesy1'] / 1000));
                }
                temp2.push(Thous2Int(list[i]['num0']));
                if (dates.length > 1) {
                    temp2.push(Thous2Int(list[i]['num1']));
                }
                temp2.push(Thous2Int(list[i]['price0']));
                if (dates.length > 1) {
                    temp2.push(Thous2Int(list[i]['price1']));
                    temp2.push(list[i].info == undefined ? '' : (list[i]['growth_0'] == null ? '' : list[i]['growth_0']));
                }
                temp2.push(list[i]['share'] == undefined ? '' : list[i]['share']);
                temp2.push(list[i]['total_share'] == undefined ? '' : list[i]['total_share']);
                if (dates.length > 1) {
                    temp2.push(Math.round((list[i]['salesy0'] + list[i]['salesy1']) / 1000));
                } else {
                    temp2.push(Math.round(list[i]['salesy0'] / 1000));
                }
                temp2.push(Thous2Int(list[i]['sum_num']));

                xlsxArr.push(temp2);
            }
            let ElementID = 'table-download';
            //downloadCsv(header, body, ElementID);

            this.xlsxArr = xlsxArr;
            this.mergeArr = mergeArr;

            $('#table-download').show();
        },

    };
    var tableApp = new Vue({
        el: "#table-1-container",
        data: {
            // //保留dataAttr和dataList
            // keepDataAttr : true ,
            // keepDataList : true ,
            // //不隐藏
            // keepVisible : true ,
            dataLoaded: false,
            dataAttr: {
                //最大的负增长率
                'maxGrowthNegative': 0,
                //絕對值最大的增長率
                'maxGrowth': 0,
                'minGrowth': 0,
                //最大的share
                'maxShare': 0,
                'minShare': 0,
                //offset
                'offsetGrowth': 0,
                'offsetShare': 0,
                'offsetTotalShare': 0,
            },
            datalist: [],
            page: window.formApp.page,
            xlsxArr: [],
            mergeArr: [],
            priceFlag: -1,
            percentFlag: -1,
            sumFlag: -1,
            salesFlag: -1,
        },
        computed: computed,
        methods: methods,
        watch: watch,
        mounted: function () {
            let _this = this;
            $(window).on('resize scroll', function () {
                cancelAnimationFrame(_this.alignTimeFunc);
                _this.alignTimeFunc = requestAnimationFrame(function () {
                    _this.align();
                }, 0);
            });

        }
    });
    window.setCharts('table', tableApp);
}