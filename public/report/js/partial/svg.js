(function() {
  $(function() {
    var showSVG;
    showSVG = function() {
      var setPathLengthToStyle;
      setPathLengthToStyle = function($obj) {
        var arr, len;
        len = void 0;
        arr = [];
        Array.prototype.slice.call($obj).forEach(function(path, i) {
          arr.push(path);
          len = arr[i].getTotalLength() + 30 + 1 | 0;
          arr[i].style.strokeDasharray = len;
          arr[i].style.strokeDashoffset = len;
        });
      };
      return $('.itemIcons').each(function() {
        $(this).one('inview', function(event, isInView, visiblePartX, visiblePartY) {
          var $path, $svgItem, $this, color, pathLength;
          $this = $(this);
          $svgItem = $this.find('.svgItem');
          color = '#444';
          if ($this.hasClass('inverse')) {
            color = '#fff';
          }
          if (isInView) {
            $svgItem.css({
              opacity: 1
            });
            $path = $($svgItem[0].contentDocument).find('path');
            $path.css({
              stroke: color,
              fill: 'rgba(0,0,0,0)',
              strokeWidth: .2
            });
            setPathLengthToStyle($path);
            pathLength = $path.length;
            $path.each(function(i) {
              $(this).velocity({
                strokeDashoffset: 0
              }, {
                delay: 300 * i,
                duration: 2000,
                complete: function() {
                  $(this).velocity({
                    fill: color
                  }, 1000, 'swing');
                }
              });
            });
          } else {
            $svgItem.css({
              opacity: 0
            });
          }
        });
      });
    };
  });

}).call(this);
