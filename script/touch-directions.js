var TouchDirections = {
  pressed: null,

  canMove: function(module) {
    return Engine.activeModule === module && !Engine.keyLock && !Events.activeEvent();
  },

  addTo: function(module) {
    var pad = $('<div>').addClass('touch-directions').attr({
      role: 'group',
      'aria-label': _('Direction controls')
    }).appendTo(module.panel);

    [
      ['up', '↑', 38, _('Move up')],
      ['left', '←', 37, _('Move left')],
      ['down', '↓', 40, _('Move down')],
      ['right', '→', 39, _('Move right')]
    ].forEach(function(direction) {
      var key = { which: direction[2] };
      var button = $('<button>').attr({
        type: 'button',
        'aria-label': direction[3],
        'data-direction': direction[0]
      }).text(direction[1]).appendTo(pad)[0];

      function move() {
        module.keyDown(key);
        if(module === Space) {
          Space.moveShip();
        }
      }

      button.addEventListener('pointerdown', function(event) {
        if(event.button !== 0 || TouchDirections.pressed || !TouchDirections.canMove(module)) {
          return;
        }
        button.setPointerCapture(event.pointerId);
        var press = TouchDirections.pressed = { button: button, pointerId: event.pointerId, module: module, key: key };
        button.classList.add('pressed');
        move();
        if(module === World && TouchDirections.pressed === press) {
          var repeat = function() {
            if(!TouchDirections.canMove(module)) {
              TouchDirections.release();
              return;
            }
            move();
            if(TouchDirections.pressed === press) {
              press.timer = setTimeout(repeat, 150);
            }
          };
          press.timer = setTimeout(repeat, 325);
        }
      });

      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(type) {
        button.addEventListener(type, function(event) {
          var press = TouchDirections.pressed;
          if(press && press.button === button && press.pointerId === event.pointerId) {
            TouchDirections.release();
          }
        });
      });

      ['keydown', 'keyup'].forEach(function(type) {
        button.addEventListener(type, function(event) {
          if(event.key === 'Enter' || event.key === ' ') {
            event.stopPropagation();
          }
        });
      });

      button.addEventListener('click', function(event) {
        // Keyboard and assistive technology clicks have no preceding pointer press.
        if(event.detail === 0 && TouchDirections.canMove(module)) {
          move();
          if(module.keyUp) {
            module.keyUp(key);
          }
        }
      });
    });

    // The map's legacy swipe handlers should not see a press on the direction pad.
    pad.on('touchstart', function(event) { event.stopPropagation(); });
  },

  release: function() {
    var press = TouchDirections.pressed;
    if(!press) {
      return;
    }
    TouchDirections.pressed = null;
    clearTimeout(press.timer);
    press.button.classList.remove('pressed');
    if(press.module.keyUp) {
      press.module.keyUp(press.key);
    }
    if(press.button.hasPointerCapture(press.pointerId)) {
      press.button.releasePointerCapture(press.pointerId);
    }
  }
};

window.addEventListener('blur', TouchDirections.release);
document.addEventListener('visibilitychange', function() {
  if(document.hidden) {
    TouchDirections.release();
  }
});
