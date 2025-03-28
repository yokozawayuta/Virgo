(function() {
  $(function() {
    $('.productItems .item').on('inview', function(event, isInView) {
      var $item, i, item, len, list;
      list = [
        {
          "class": 'item-odd',
          animation: 'n-fadeInRight10'
        }, {
          "class": 'item-even',
          animation: 'n-fadeInLeft10'
        }
      ];
      for (i = 0, len = list.length; i < len; i++) {
        item = list[i];
        $item = $(this);
        if ($item.hasClass(item["class"])) {
          if (isInView) {
            $item.addClass(item.animation).css('visibility', 'visible');
          } else {
            $item.removeClass(item.animation).css('visibility', 'hidden');
          }
        }
      }
    });
    window.addEventListener('load', function() {
      return console.log("load event");
    });
    $('a[href\^="\#"]').click(function() {
      var href, position, speed, target;
      speed = 400;
      href = $(this).attr('href');
      target = $(href === '#' || href === '' ? 'html' : href);
      position = target.offset().top;
      $('body,html').animate({
        scrollTop: position
      }, speed, 'swing');
      return false;
    });
    $('.serviceContent').hover((function() {
      $(this).find('.more a').css('opacity', '1');
    }), function() {
      $(this).find('.more a').css('opacity', '.1');
    });
    $('.footer_list dt').on('inview', function(event, isInView) {
      if (isInView) {
        $(this).addClass('fadeInUp').css('visibility', 'visible');
      } else {
        $(this).removeClass('fadeInUp').css('visibility', 'hidden');
      }
    });
    return $('.jsanim_dashboard_content').on('inview', function(event, isInView) {
      if (isInView) {
        $(this).addClass('fadeIn').css('visibility', 'visible');
      } else {
        $(this).removeClass('fadeIn').css('visibility', 'hidden');
      }
    });
  });

}).call(this);
