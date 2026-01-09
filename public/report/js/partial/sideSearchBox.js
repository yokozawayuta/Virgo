(function() {
  $(function() {
    window.nintApp.showSideSearchBox = function(pre_eleIDs) {
      var full_eleIDs, i, id, len;
      full_eleIDs = ["date", "date_month", "area", "genre", "maker", "brand", "value", "disp", "age", "sex", "submit"];
      $('#sidebarForm_loading').show();
      for (i = 0, len = full_eleIDs.length; i < len; i++) {
        id = full_eleIDs[i];
        if (0 <= _.indexOf(pre_eleIDs, id)) {
          $("#sidebarForm_" + id).removeClass('hide');
          $("#sidebarForm_" + id).show();
        } else {
          $("#sidebarForm_" + id).hide();
        }
      }
      return $('#sidebarForm_loading').hide();
    };
  });

}).call(this);
