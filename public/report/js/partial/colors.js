(function() {
  $(function() {
    var COLOR_STEP1, COLOR_STEP2, colorBases_china, colorBases_ec, colorBases_research, colorsContena, createColors, fullColors;
    fullColors = {};
    if (window.nintApp == null) {
      window.nintApp = {};
    }
    createColors = function(pre_colorBases, pre_color_step) {
      var base, colorStpVal, colors, i, j, k, l, len, len1, m, ref, ref1;
      colors = [];
      colorStpVal = 50 / pre_color_step;
      for (i = j = 0, ref = pre_color_step; 0 <= ref ? j <= ref : j >= ref; i = 0 <= ref ? ++j : --j) {
        for (k = 0, len = pre_colorBases.length; k < len; k++) {
          base = pre_colorBases[k];
          colors.push(tinycolor(base).lighten(i * colorStpVal).toString());
        }
      }
      for (i = l = 0, ref1 = pre_color_step; 0 <= ref1 ? l <= ref1 : l >= ref1; i = 0 <= ref1 ? ++l : --l) {
        for (m = 0, len1 = pre_colorBases.length; m < len1; m++) {
          base = pre_colorBases[m];
          colors.push(tinycolor(base).darken(i * colorStpVal).toString());
        }
      }
      var temp = [];
      for(var i in colors){
          var t = colors[i].indexOf('#f');
          if(t<0){
              temp.push(colors[i]);
          }
      }
      return temp;
    };
    colorsContena = [];
    COLOR_STEP1 = 4;
    COLOR_STEP2 = 8;
    colorBases_china = ['#0079AE', '#E74C3C', '#ECC81D', '#1ca78b', '#a73dba', '#808080'];
    colorBases_research = ['#0d54ac', '#ECC81D', '#E74C3C', '#1ca78b', '#a73dba', '#808080'];
    colorBases_ec = ['#0D54AC', '#ECC81D', '#E74C3C', '#1ca78b', '#a73dba', '#808080'];
    colorsContena.push(createColors(colorBases_china, COLOR_STEP1));
    colorsContena.push(createColors([colorBases_china[0]], COLOR_STEP2));
    colorsContena.push(createColors(colorBases_research, COLOR_STEP1));
    colorsContena.push(createColors([colorBases_research[0]], COLOR_STEP2));
    colorsContena.push(createColors(colorBases_ec, COLOR_STEP1));
    colorsContena.push(createColors([colorBases_ec[0]], COLOR_STEP2));
    window.nintApp.getColors = function(pre_appType) {
      switch (pre_appType) {
        case "china":
          return colorsContena[0];
        case "research":
          return colorsContena[2];
        case "ec":
          return colorsContena[4];
      }
    };
  });

}).call(this);
