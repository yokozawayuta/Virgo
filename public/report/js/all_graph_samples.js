(function() {
  $(function() {
    var appData, arg, charts, graphData, i, kv, pair;
    if (window.nintApp == null) {
      window.nintApp = {};
    }
    charts = window.nintApp.charts;
    appData = window.nintApp.appData;
    arg = new Object;
    pair = location.search.substring(1).split('&');
    i = 0;
    while (pair[i]) {
      kv = pair[i].split('=');
      arg[kv[0]] = kv[1];
      i++;
    }
    graphData = [['曲線グラフ(hover全て)', nintApp.TABLE_TYPE.areaChart, 'spline', nintApp.trendData], ['曲線グラフ(hover一つ)', nintApp.TABLE_TYPE.areaChart, 'spline_single', nintApp.trendData], ['曲線グラフ(要素過多)', nintApp.TABLE_TYPE.areaChart, 'spline', nintApp.sampleData], ['曲線グラフ', nintApp.TABLE_TYPE.areaChart, 'areaspline', nintApp.dashboard.areaSplineData], ['エリアグラフ_パーセント', nintApp.TABLE_TYPE.pieChart, 'area_stack_percent', nintApp.trendData], ['エリアグラフ_合計', nintApp.TABLE_TYPE.pieChart, 'area_stack', nintApp.trendData], ['カラムグラフ_パーセント', nintApp.TABLE_TYPE.barChart, 'column_stack_percent', nintApp.trendData], ['カラムグラフ_合計', nintApp.TABLE_TYPE.barChart, 'column_stack', nintApp.trendData], ['棒グラフ', nintApp.TABLE_TYPE.barChart, 'bar', nintApp.genre.sales.bar_data], ['円グラフ', nintApp.TABLE_TYPE.pieChart, 'pie', nintApp.genre.sales.pie_data]];
    window.addEventListener('load', function() {
      var delay, item, k, nintApp;
      nintApp = window.nintApp;
      delay = 500;
      window.revealConfig.delay = delay;
      sr.reveal('.sr_show', window.revealConfig, 500);
      k = 0;
      while (graphData[k]) {
        item = graphData[k];
        $('#graph' + (k + 1)).html(nintApp.getTableHtmlFrame(item[0], item[1], ""));
        k++;
      }
      return window.setTimeout(function() {
        var results;
        k = 0;
        results = [];
        while (graphData[k]) {
          item = graphData[k];
          charts.buildCharts('#graph' + (k + 1) + ' .aj_tableTemplate_main', item[2], item[3], appData.colors);
          results.push(k++);
        }
        return results;
      }, delay);
    });
  });

}).call(this);
