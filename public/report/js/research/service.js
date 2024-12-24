(function() {
  $(function() {
    if (window.nintApp == null) {
      window.nintApp = {};
    }
    window.nintApp.ShowNavbar = function() {
      return $('#nav-genre').removeClass('hide');
    };
    window.nintApp.ActiveNavbar = function(pre_name) {
      $('#nav-genre').removeClass('active');
      return $('#nav-genre').addClass('active');
    };
    $("#headerNav_research").removeClass('hide');
    window.nintApp.appData = {
      appType: "research",
      headerNavType: 0,
      colors: window.nintApp.getColors("research")
    };
    window.nintApp.ShowNavbar();
  });

}).call(this);
