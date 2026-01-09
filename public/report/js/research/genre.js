(function() {
              



  $(function() {
              // $("#notice_list").on('mouseover',function(){
              //            $("#show_notice").show();
              //            $("#notice_list").on('mouseleave',function(){
                         
              //             var x = event.offsetX;
              //             var y = event.offsetY; 
                            
              //             if( x >= 160 || y >=25||y<0){
              //                 $("#show_notice").hide();
              //             }
              //            });
              //            $("#show_notice").on('mouseleave',function(){
              //                  $("#show_notice").hide();
              //            });
              // });

              // $(".my_menu>a>li").on('mouseover',function(){
              //             $(this).css({"background-color":"rgba(15, 96, 196, 0.8)"});
              //             $(this).css({"color":"white"});
              // });
              // $(".my_menu>a>li").on('mouseleave',function(){
              //             $(this).css({"background-color":"rgba(255, 255, 255, 0.9)"});
              //             $(this).css({"color":"black"});
            
              // });





    var appData, changeResult, charts, genreData, prevMiddleNav;
    if (window.nintApp == null) {
      window.nintApp = {};
    }
    genreData = window.nintApp.genre;
    charts = window.nintApp.charts;
    appData = window.nintApp.appData;
    window.nintApp.changeHeaderNav = function() {
        window.nintApp.changeMiddleNav(curPageMiddleNavId);
      return false;
    };
    window.nintApp.changeMiddleNav = function(pre_middleNav) {
      changeResult(pre_middleNav);
      return false;
    };
    changeResult = function(pre_middleNav) {
      var delay, nintApp;
      delay = 100;
      window.revealConfig.delay = delay;
      nintApp = window.nintApp;
      switch (pre_middleNav) {
        case "genre_area":
          nintApp.genre.showFrame(['#graph_bar', '#graph_pie', '#graph_pie_2','#table_list']);
          window.setTimeout(function() {
            charts.buildCharts('#graph_pie_2 .aj_tableTemplate_main', 'pie', genreData.sales.pie_data_2, appData.colors);
            charts.buildCharts('#graph_pie .aj_tableTemplate_main', 'pie', genreData.sales.pie_data, appData.colors);
            charts.buildCharts('#graph_bar .aj_tableTemplate_main', 'bar', genreData.sales.bar_data, appData.colors);
            return $('#table_list .aj_tableTemplate_main').html(nintApp.genre.getTableHtml_sales(genreData.sales.table_data));
          }, delay);
          break;
        case "genre_time":
          nintApp.genre.showFrame(['#graph_area','#graph_bar','#table_list']);
          window.setTimeout(function() {
            charts.buildCharts('#graph_area .aj_tableTemplate_main', 'spline_single', genreData.genreTime.price.area_data, appData.colors);
			charts.buildCharts('#graph_bar .aj_tableTemplate_main', 'bar', genreData.genreTime.price.bar_data, appData.colors);
            return $('#table_list .aj_tableTemplate_main').html(nintApp.genre.getTableHtml_genreTime_price(genreData.genreTime.price.table_data));
          }, delay);
          break;
        case "hit_product":
          nintApp.genre.showFrame(['#table_list']);
          window.setTimeout(function() {
            return $('#table_list .aj_tableTemplate_main').html(nintApp.genre.getTableHtml_hitProduct(genreData.hitProduct.data));
          }, delay);
          break;
        case "hit_item":
          nintApp.genre.showFrame(['#table_list']);
          window.setTimeout(function() {
            return $('#table_list .aj_tableTemplate_main').html(nintApp.genre.getTableHtml_hitItem(genreData.hitItem.data));
          }, delay);
          break;
        case "hit_shop":
          nintApp.genre.showFrame(['#table_list']);
          window.setTimeout(function() {
            return $('#table_list .aj_tableTemplate_main').html(nintApp.genre.getTableHtml_hitShop(genreData.hitShop.data));
          }, delay);
      }
      return sr.reveal('.sr_show', window.revealConfig, 500);
    };
    window.addEventListener('load', function() {
      var nintApp;
      nintApp = window.nintApp;
      $('#modalGenreBody').html(nintApp.genre.getModalHtml_genreAll(nintApp.genreAll));
      return nintApp.changeHeaderNav();
    });
  });

}).call(this);
