(function() {
  $(function() {
    var _createModal_genreAll, _createTable_genreTime_price, _createTable_hitItem, _createTable_hitProduct, _createTable_hitShop, _createTable_sales;
    if (window.nintApp == null) {
      window.nintApp = {};
    }
    if (!window.nintApp.genre) {
      window.nintApp.genre = {};
    }
    _createTable_sales = _.template($("#tp_table_genre_sales").text());
    window.nintApp.genre.getTableHtml_sales = function(data) {
      return _createTable_sales({
        "data": data
      });
    };
    _createTable_genreTime_price = _.template($("#tp_table_genre_genreTime_price").text());
    window.nintApp.genre.getTableHtml_genreTime_price = function(data) {
      return _createTable_genreTime_price({
        "data": data
      });
    };
    _createTable_hitProduct = _.template($("#tp_table_genre_hitProduct").text());
    window.nintApp.genre.getTableHtml_hitProduct = function(data) {
      return _createTable_hitProduct({
        "data": data
      });
    };
    _createTable_hitItem = _.template($("#tp_table_genre_hitItem").text());
    window.nintApp.genre.getTableHtml_hitItem = function(data) {
      return _createTable_hitItem({
        "data": data
      });
    };
    _createTable_hitShop = _.template($("#tp_table_genre_hitShop").text());
    window.nintApp.genre.getTableHtml_hitShop = function(data) {
      return _createTable_hitShop({
        "data": data
      });
    };
    _createModal_genreAll = _.template($("#tp_modal_genreAll").text());
    window.nintApp.genre.getModalHtml_genreAll = function(data) {
      return _createModal_genreAll({
        "data": data
      });
    };
    window.nintApp.genre.showMiddleNavForm = function(pre_eleIDs) {
      var full_eleIDs, i, id, len;
      full_eleIDs = ["segment_jp", "segment", "segment_research", "segment_rakuten", "disp", "disp_time", "rank", "submit"];
      $('#middleNavForm_loading').show();
      for (i = 0, len = full_eleIDs.length; i < len; i++) {
        id = full_eleIDs[i];
        if (0 <= _.indexOf(pre_eleIDs, id)) {
          $("#middleNavForm_" + id).show();
          $("#middleNavForm_" + id).removeClass('hide');
        } else {
          $("#middleNavForm_" + id).hide();
        }
      }
      return $('#middleNavForm_loading').hide();
    };
    window.nintApp.genre.showFrame = function(pre_frames) {
      var colNum, graphCnt, i, id, len, removeAllColClass;
      $('#graph_bar').empty();
      $('#graph_area').empty();
      $('#graph_pie_2').empty();
      $('#graph_pie').empty();
      $('#table_list').empty();
      graphCnt = 0;
      for (i = 0, len = pre_frames.length; i < len; i++) {
        id = pre_frames[i];
        switch (id) {
          case "#graph_bar":
            graphCnt++;
            $('#graph_bar').html(nintApp.getTableHtmlFrame('棒グラフ', nintApp.TABLE_TYPE.barChart, ""));
            break;
          case "#graph_area":
            graphCnt++;
            $('#graph_area').html(nintApp.getTableHtmlFrame('曲線グラフ', nintApp.TABLE_TYPE.areaChart, ""));
            break;
          case "#graph_pie_2":
            graphCnt++;
            $('#graph_pie_2').html(nintApp.getTableHtmlFrame('円グラフ', nintApp.TABLE_TYPE.pieChart, ""));
            break;
          case "#graph_pie":
            graphCnt++;
            $('#graph_pie').html(nintApp.getTableHtmlFrame('円グラフ', nintApp.TABLE_TYPE.pieChart, ""));
            break;
          case "#table_list":
            $('#table_list').html(nintApp.getTableHtmlFrame('リスト', nintApp.TABLE_TYPE.list, ""));
        }
      }
      if (0 < graphCnt) {
      //   colNum = 12 / (graphCnt-1);
        removeAllColClass = function(index, className) {
          return (className.match(/\bcol-\S+/g || [])).join(' ');
        };
        $('#graph_bar').removeClass(removeAllColClass).addClass("col-sm-" + colNum);
        $('#graph_area').removeClass(removeAllColClass).addClass("col-sm-" + colNum);
        $('#graph_pie_2').removeClass(removeAllColClass).addClass("col-sm-" + colNum);
        return $('#graph_pie').removeClass(removeAllColClass).addClass("col-sm-" + colNum);
      }
    };
  });

}).call(this);
