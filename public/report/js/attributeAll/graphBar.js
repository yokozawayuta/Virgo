var getChildRequest = 0;
var saveDataRequest = 0;
var getcategoryRequest = 0;
var categoryNum = 0;
function cssSetting(page_type, level, structureType) {

    changeNums(page_type, structureType);
    var $table = $("#" + page_type + "_level_" + level + " .bar-chart");
    var tableWidth = $table.outerWidth();
    var titleWidth = $table.children().children(".graph-title").children().children(".title").outerWidth();
    var titleRight = (tableWidth - titleWidth) / 2;
    $table.children().children(".graph-title").children().children(".title").css("right", titleRight);
    var $this = $("#" + page_type + "_level_" + level + " .bar");
    $this.each(function () {
        var length = $(this).parent().outerWidth();
        var rate = $(this).attr("data-rate");
        var sortType = $(this).parent().parent().parent().attr("date-sortType");
        var name = $(this).parent().siblings(".category").children(':first').html();
        var tdWidth = $(this).parent().width();
        var cid = $(this).parent().parent().attr("data-id");
        var initTop = 40;
        var initRight = 0;
        var top = 0;
        var right = 0;
        initChecked(page_type, $(this), cid);
        $(this).animate({ 'width': rate + "%" }, 1000).mouseover(function (e) {
            top = initTop + parseInt($(this).parent().parent().index() - 1) * 24;
            $(this).css({ 'background': 'rgb(65,80,171)', 'cursor': 'pointer' }).siblings().css({ 'top': top, 'display': 'inherit' }).children().css({ 'display': 'inherit' }).parent().each(function () {
                var width = $(this).children().outerWidth() + 20;
                right = width;
                $(this).css({ 'width': width, 'right': 0 });
            });
        }).mouseout(function () {
            $(this).css({ 'background': '#0d54ac', 'cursor': 'default' }).siblings().css({ 'display': 'none' }).children().css({ 'display': 'none' });
        }).parent().mouseover(function (e) {
            top = initTop + parseInt($(this).parent().index() - 1) * 24;
            $(this).children(":first").css({ 'background': 'rgb(65,80,171)' }).siblings().css({ 'top': top, 'display': 'inherit' }).children().css({ 'display': 'inherit' }).parent().each(function () {
                var width = $(this).children().outerWidth() + 20;
                right = width;
                $(this).css({ 'width': width, 'right': 0 });
            });
        }).mouseout(function () {
            $(this).children(":first").css({ 'background': '#0d54ac' }).siblings().css({ 'display': 'none' });
        });
    });
}

function getChild(page_type, lv, id, structureType) {
    var $this = $("#" + page_type + "_level_" + lv + " tr[data-id='" + id + "']");
    var chart = $("#" + page_type + "_level_" + lv);
    var level = $this.parent().parent().attr("data-level") ? $this.parent().parent().attr("data-level") : 0;
    var parentCid = $this.parent().parent().attr("data-parent") ? $this.parent().parent().attr("data-parent") : 0;
    var cid = $this.attr("data-id");
    var parent_name = $this.children(".category").children(".category-name").html();
    var selectCid = $(window.parent.document).find("#" + page_type + "-category-cid").val().split("_")[1];
    var form = {};
    var parent = $("#" + page_type + "_level_" + lv).parent().children().eq($("#" + page_type + "_level_" + lv).index() - 1);
    form.startMonth = $(window.parent.document).find('#CategorySettingForm_startMonth').val();
    form.endMonth = $(window.parent.document).find('#CategorySettingForm_endMonth').val();
    form.makercd = $(window.parent.document).find('#CategorySettingForm_makercd').val();
    form.sortType = $(window.parent.document).find('#CategorySettingForm_sortType').val();
    form.maker = $(window.parent.document).find('#CategorySettingForm_maker').val();
    form.sType = $(window.parent.document).find('#CategorySettingForm_sType').val();
    form.keyword = $(window.parent.document).find('#CategorySettingForm_keyword').val();
    $this.children(":last").css({ 'background': '#C6E2FF' }).parent().siblings().children().css({ 'background': '' });
    if (getChildRequest == 0) {
        if (cid != selectCid) {
            chart.nextAll().remove();
            if (cid) {
                getChildRequest += 1;
                $.ajax({
                    url: baseUrl + '/attributeAll/getItemCategoryByCid',
                    type: 'POST',
                    data: {
                        level: level,
                        cid: cid,
                        parent_name: parent_name,
                        page_type: page_type,
                        form: form
                    },
                    dataType: 'json',
                    success: function (resp) {
                        getChildRequest -= 1;
                        if (resp.ok) {
                            chart.after(resp.html);
                            var currentCid = resp.cid ? resp.cid : cid;
                            $(window.parent.document).find('#' + page_type + '-category-cid').val(level + "_" + currentCid);
                        } else {
                            window.parent.jAlert(resp.msg, "注意");
                            chart.next().remove();
                            $(window.parent.document).find('#' + page_type + '-category-cid').val(level + "_" + cid);
                        }
                    }
                });
            } else {
                if (!$this.data('parent')) {
                    $(window.parent.document).find('#' + page_type + '-category-cid').val("0_0");
                } else {
                    if (page_type == "amazon") {
                        $(window.parent.document).find('#' + page_type + '-category-cid').val(level + "_" + parentCid);
                    } else {
                        $(window.parent.document).find('#' + page_type + '-category-cid').val((parseInt(level) - 1) + "_" + parentCid);
                    }
                }
            }
        }
    }
    if ($this.children(":first").children(".category-select").prop("checked") != true) {
        $this.children(":first").children(".category-select").prop("checked", true);
        checkHasChild(page_type, lv, id, 0, structureType);
    }
}

function selectCategory(page_type, lv, id, structureType) {
    var $this = $("#" + page_type + "_level_" + lv + " tr[data-id='" + id + "']");
    if ($this.children(".category").children(".category-select").prop("checked") == true && $this.children(".category").children(".category-select").prop("disabled") != true) {
        $this.children(".category").children(".category-select").prop("checked", false);
    } else if ($this.children(".category").children(".category-select").prop("checked") != true) {
        $this.children(".category").children(".category-select").prop("checked", true);
    }
    checkHasChild(page_type, lv, id, 1, structureType);
}

function checkHasChild(page_type, lv, id, isAlert, structureType) {
    var hasChild = 0;
    var is_add = true;
    var $this = $("#" + page_type + "_level_" + lv + " tr[data-id='" + id + "']");
    var parent_cid = $this.parent().parent().attr("data-parent");
    var index = 0;
    if ($("#" + page_type + "_level_" + lv).parent().children().eq($("#" + page_type + "_level_" + lv).index() - 1).attr("type") === "text/javascript") {
        index = 1;
    }
    var parent = $("#" + page_type + "_level_" + lv).parent().children().eq($("#" + page_type + "_level_" + lv).index() - index - 1);
    if ($this.children(".category").children(".category-select").prop("checked") != true) {
        categoryNum -= 1;
        is_add = false;
        hasChild = 0;
    } else {
        if (categoryNum == 20 && $this.find('.category-select').prop("disabled") != true && $this.find('.category-select').prop("checked") == true && (parent_cid == 0 || parent_cid > 0 && (parent.find("tr[data-id='" + parent_cid + "']").find('.category-select').prop('disabled') == true || parent.find("tr[data-id='" + parent_cid + "']").find('.category-select').prop('checked') != true))) {
            $this.children(".category").children(".category-select").prop("checked", false);
            if (isAlert)
                window.parent.jAlert('ジャンルは最大20個設定できます。', '注意');
            return false;
        }
        is_add = true;
        hasChild = 1;
    }
    $this.siblings().find(".category-select").each(function () {
        if ($(this).prop("checked") == true) {
            hasChild += 1;
        }
    });
    if (hasChild > 0) {
        parent.find("tr[data-id='" + parent_cid + "']").find(".category-select").prop("checked", true).css({ 'background': 'red' }).prop('disabled', true);
    } else {
        parent.find("tr[data-id='" + parent_cid + "']").find(".category-select").prop('disabled', false);
    }
    if (is_add == true) {
        addCid(id, parent_cid, page_type, $this, lv);
    } else {
        deleteCid(id, parent_cid, page_type, hasChild, parent);
    }
    changeNums(page_type, structureType);
    window.parent.needSavedCid = needSavedCid;
}

function setCategory(controller) {
    var stype = $("#CategorySettingForm_sType").val();
    if (stype == null) {
        stype = 'noneee';
    }
    var rakuten_data = [];
    var yahoo_data = [];
    var amazon_data = [];
    var amazonTree_data = [];
    var sum = 0;
    if (needSavedCid.length > 0) {
        sumNet = needSavedCid[1].length + needSavedCid[2].length + needSavedCid[3].length;
        sumTree = needSavedCid[1].length + needSavedCid[2].length + needSavedCid[4].length;
        rakuten_data = needSavedCid[1];
        yahoo_data = needSavedCid[2];
        amazon_data = needSavedCid[3];
        amazonTree_data = needSavedCid[4];
        if (sumNet > 20) {
            jAlert("選択種類構造(Original)してるジャンルは" + sumNet + "個で、上限を超えました（最大20個）。", "注意");
        } else if (sumTree > 20) {
            jAlert("選択種類構造(New)してるジャンルは" + sumTree + "個で、上限を超えました（最大20個）。", "注意");
        } else {
            jConfirm("ジャンル設定を保存しますか？", "注意", function (isSaved) {
                if (isSaved == true) {
                    if (saveDataRequest == 0) {
                        saveDataRequest += 1;
                        $.ajax({
                            url: baseUrl + '/attributeAll/insertCategory',
                            type: 'POST',
                            data: {
                                controller: controller,
                                rakuten_data: rakuten_data,
                                yahoo_data: yahoo_data,
                                amazon_data: amazon_data,
                                amazonTree_data: amazonTree_data
                                // sType:stype
                            },
                            dataType: 'json',
                            success: function (resp) {
                                saveDataRequest -= 1;
                                if (resp.ok) {
                                    showString = resp.num + '個ジャンルを設定しました';
                                    // $("#formsType").val(stype);
                                    jAlert(showString, "注意", function () {
                                        window.location.reload();
                                    });
                                } else {
                                    jAlert(resp.msg, "注意");
                                }
                            }
                        });
                    }
                }
            });
        }
    } else {
        $("#category-setting-modal").modal('hide');
        jAlert("ジャンル変化はありません。（「閉じる」をクリックしてください）", "注意");
    }
}

function showPanel(page_type) {
    $("#categorySettingFrame").contents().find("div#" + page_type + "-panel").css({ 'display': 'block' }).siblings().css({ 'display': 'none' });
    $("#middleNav_" + page_type).addClass('active').siblings().removeClass('active');
    $("#CategorySettingForm_selectedPage").val(page_type);
}

function deleteCid(id, parent_cid, page_type, hasChild, parent) {
    categoryNum -= 1;
    var flag = 0;
    var cid = [];
    var page;
    var i = 0;
    var j = 0;
    var level = parent.find(".bar-chart").attr("data-level");
    if (page_type == 'rakuten') {
        page = 1;
    } else if (page_type == 'yahoo') {
        page = 2;
    } else if (page_type == 'amazonTree') {
        page = 4;
    } else {
        page = 3;
    }
    for (i in treeCid[page]) {
        if (i == id) {
            cid = cid.concat(treeCid[page][i]);
            treeCid[page].splice(i, 1);
        } else {
            if (cid.indexOf(i) > -1) {
                cid = cid.concat(treeCid[page][i]);
                treeCid[page].splice(i, 1);
            }
        }
        if (i == parent_cid) {
            for (j in treeCid[page][i]) {
                if (treeCid[page][i][j] == id) {
                    treeCid[page][i].splice(j, 1);
                }
            }
        }
    }
    if (cid.length > 0) {
        for (j in needSavedCid[page]) {
            if (page != 3) {
                index = cid.indexOf(needSavedCid[page][j]);
            } else {
                index = cid.indexOf(needSavedCid[page][j]['cid']);
            }
            if (index > -1) {
                needSavedCid[page].splice(j, 1);
                cid.splice(index, 1);
            }
        }
    }
    for (i in needSavedCid[page]) {
        if (page != 3) {
            if (needSavedCid[page][i] == id) {
                needSavedCid[page].splice(i, 1);
            }
        } else {
            if (needSavedCid[page][i]['cid'] == id) {
                needSavedCid[page].splice(i, 1);
            }
        }
    }
    if (parent_cid > 0) {
        if (!hasChild) {
            if (page != 3) {
                needSavedCid[page].push(parent_cid);
            } else {
                var idObj = {};
                idObj['cid'] = parent_cid;
                idObj['level'] = level;
                needSavedCid[page].push(idObj);
            }
        }
    }
    parent.needSavedCid = needSavedCid;
    parent.treeCid = treeCid;
}

function addCid(id, parent_cid, page_type, itself, level) {
    var index = -1;
    var idObj = new Object();
    var page;
    var hasChild = itself.find(".category-select").prop("disabled") == true;
    if (page_type == 'rakuten') {
        page = 1;
    } else if (page_type == 'yahoo') {
        page = 2;
    } else if (page_type == 'amazonTree') {
        page = 4;
    } else {
        page = 3;
    }
    if (parent_cid > 0) {
        if (!treeCid[page][parent_cid]) {
            treeCid[page][parent_cid] = [];
        }
        treeCid[page][parent_cid].push(id);
        for (i in needSavedCid[page]) {
            if (page != 3) {
                if (parent_cid == needSavedCid[page][i]) {
                    needSavedCid[page].splice(i, 1);
                }
            } else {
                if (parent_cid == needSavedCid[page][i]['cid']) {
                    needSavedCid[page].splice(i, 1);
                }
            }

        }
    }
    if (!hasChild) {
        if (page != 3) {
            needSavedCid[page].push(id);
        } else {
            var idObj = new Object();
            idObj = { cid: '', level: '' };
            idObj['cid'] = id;
            idObj['level'] = level;
            needSavedCid[page].push(idObj);
        }
    }
    parent.needSavedCid = needSavedCid;
    parent.treeCid = treeCid;
}

function changeNums(page_type, structureType) {
    var id = "middleNav_" + page_type;
    if (structureType === 'tree' && id === "middleNav_amazonTree") {
        id = "middleNav_amazon";
    }
    var parentWindow = $(window.parent.document);
    var num = 0;
    var total = 0;
    var amazonCount = 0;
    if (page_type == 'rakuten') {
        page = 1;
    } else if (page_type == 'yahoo') {
        page = 2;
    } else if (page_type == 'amazonTree') {
        page = 4;
    } else if (page_type == 'amazon') {
        page = 3;
    }
    num = needSavedCid[page].length;
    for (i in needSavedCid) {
        if ((structureType === 'net' && i != 4) || (structureType === 'tree' && i != 3)) {
            total += needSavedCid[i].length;
        }
    }
    if ((structureType === 'net' && page != 4) || (structureType === 'tree' && page != 3)) {
        parentWindow.find("#" + id + " .num").html(num);
    }
    parentWindow.find("#middleNav_amazon").next().find(".num").html(total);
    categoryNum = total;
    if (structureType === 'net' && page_type == 'amazon') {
        // $("#show-amazon-panel").$("#switchTree").html("Original");
        parentWindow.find("#" + id + " .switchTree").html("Original");

    } else if (structureType === 'tree' && page_type == 'amazonTree') {
        // $("#show-amazon-panel").$("#switchTree").html("New");
        parentWindow.find("#" + id + " .switchTree").html("New");

    }

}

function initChecked(page_type, obj, cid) {
    var index = -1;
    if (page_type == 'rakuten') {
        page = 1;
    } else if (page_type == 'yahoo') {
        page = 2;
    } else if (page_type == 'amazonTree') {
        page = 4;
    } else if (page_type == 'amazon') {
        page = 3;
    }
    if (page != 3) {
        index = needSavedCid[page].indexOf(cid);
    } else {
        for (i in needSavedCid[page]) {
            if (needSavedCid[page][i]['cid'] == cid) {
                index = i;
            }
        }
    }
    if (index == -1) {
        // index=treeCid[page].indexOf(cid);
        for (var i in treeCid[page]) {
            if (i == cid) {
                obj.parent().siblings().find(".category-select").prop("checked", true).prop("disabled", true);
            }
        }
    } else {
        obj.parent().siblings().find(".category-select").prop("checked", true);
    }
}

function initTabForShowPanel() {
    var page_type = $(window.parent.document).find("#CategorySettingForm_selectedPage").val();
    $("div#" + page_type + "-panel").css({ 'display': 'block' }).siblings().css({ 'display': 'none' });
}

function backToLogin() {
    parent.location.reload();
}

function checkDate() {
    var start = $("#CategorySettingForm_startMonth").val();
    var end = $("#CategorySettingForm_endMonth").val();
    var startDate = new Date(start.replace(/\-/g, "\/"));
    var endDate = new Date(end.replace(/\-/g, "\/"));
    if (startDate > endDate) {
        end = start;
    }
    $("#CategorySettingForm_endMonth").val(end);
}
