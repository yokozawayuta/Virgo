(function() {
  $(function() {
    var _createPanelFrame, appData, arg, datePickerSetting, getURLArg;
    if (window.nintApp == null) {
      window.nintApp = {};
    }
    appData = window.nintApp.appData;
    getURLArg = function() {
      var arg, i, kv, pair;
      arg = new Object;
      pair = location.search.substring(1).split('&');
      i = 0;
      while (pair[i]) {
        kv = pair[i].split('=');
        arg[kv[0]] = kv[1];
        i++;
      }
      return arg;
    };
    arg = getURLArg();
    window.nintApp.arg = arg;
    datePickerSetting = {
      format: "yyyy/mm"
    };
//    $('#dateIn').datepicker(datePickerSetting);
//    $('#dateOut').datepicker(datePickerSetting);
    window.nintApp.changeSelectLi = function(pre_self) {
      var $li, $selfLi, $selfUl, index, j, len, li, ref, selfIndex, text;
      $selfLi = $(pre_self).parent();
      $selfUl = $selfLi.parent();
      selfIndex = $selfLi.prevAll('li').length;
      ref = $selfUl.children("li");
      for (j = 0, len = ref.length; j < len; j++) {
        li = ref[j];
        $li = $(li);
        index = $li.prevAll('li').length;
        $li.removeClass("active");
        if (index === selfIndex) {
          $li.addClass("active");
        }
      }
      text = $(pre_self).text();
      $selfLi.parent().prev().find(".text").text(text);
      return false;
    };
    window.nintApp.changeSelectLi_btns = function(pre_self) {
      window.nintApp.changeSelectLi(pre_self);
      return false;
    };
    _createPanelFrame = _.template($("#tp_panelFrame").text());
    window.nintApp.TABLE_TYPE = {
      list: "list",
      areaChart: "areaChart",
      barChart: "barChart",
      pieChart: "pieChart"
    };
    window.nintApp.getTableHtmlFrame = function(title, type, detailURL, xlsURL) {
      var $html, html;
      if (detailURL == null) {
        detailURL = "";
      }
      if (xlsURL == null) {
        xlsURL = "";
      }
      html = _createPanelFrame({
        "title": title,
        "type": type,
        "detailURL": detailURL,
        "xlsURL": xlsURL
      });
      $html = $(html);
      $html.find(".aj_detailURL").attr("href", detailURL);
      return $html;
    };
    window.nintApp.changeSelectHeaderLi = function(pre_self) {
        return;
        window.nintApp.changeSelectLi(pre_self);
      appData.headerNavType = $(pre_self).data("headerNavType");
      if (!_.isUndefined(window.nintApp.changeHeaderNav)) {
        window.nintApp.changeHeaderNav();
      }
      return false;
    };
    window.nintApp.getHeaderNavType = function() {
      return 0;
    };
    window.addEventListener('load', function() {
      var url = window.location.href;
      var reg = /attribute/; 
      var r = url.match(reg); 
      if(r){
          window.nintApp.ActiveNavbar(arg.nav);
      }
      window.sr = ScrollReveal();
      return window.revealConfig = {
        delay: 0,
        duration: 800,
        scale: 1,
        easing: 'ease-out',
        distance: '20px',
        mobile: true,
        opacity: .1
      };
    });
  });

}).call(this);

function fmoney(s, n) {
    if(isNaN(s)) return '--';
    n = n >= 0 && n <= 20 ? n : 2;
    s = parseFloat((s + "").replace(/[^\d\.-]/g, "")).toFixed(n) + "";
    var l = s.split(".")[0].split("").reverse(), r = s.split(".")[1];
    t = "";
    r = r ? ("." + r) : '';
    for (i = 0; i < l.length; i++) {
        t += l[i] + ((i + 1) % 3 == 0 && (i + 1) != l.length ? "," : "");
    }
    return t.split("").reverse().join("") + r;
}

function getColors(){
  var base, colorStpVal;
  var COLOR_STEP = 4;
  var COLOR_BASES = ['#0d54ac', '#ECC81D', '#E74C3C', '#1ca78b', '#a73dba', '#808080'];
  var temp = [];
  var colors = [];
  colorStpVal = 50 / COLOR_STEP;
  for (i = 0; i < COLOR_STEP; i++) {
    for (k = 0; k < COLOR_BASES.length; k++) {
      base = COLOR_BASES[k];
      colors.push(tinycolor(base).lighten(i * colorStpVal).toString());
    }
  }
  for (i = 0; i<COLOR_STEP; i++) {
    for (m = 0; m<COLOR_BASES.length; m++) {
      base = COLOR_BASES[m];
      colors.push(tinycolor(base).darken(i * colorStpVal).toString());
    }
  }
  for(var i in colors){
      var t = colors[i].indexOf('#f');
      if(t<0){
        temp.push(colors[i]);
      }
  }
  return temp;
}
