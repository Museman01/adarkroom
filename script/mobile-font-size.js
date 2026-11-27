var MobileFontSize = (function() {
  var sizes = [16, 18, 20, 22, 24, 26, 28];
  var storageKey = 'adarkroom.mobileFontSize';
  var size = 20;

  try {
    var savedSize = Number(localStorage.getItem(storageKey));
    if(sizes.indexOf(savedSize) !== -1) {
      size = savedSize;
    }
  } catch(error) {
    // The setting still works for the current page if browser storage is unavailable.
  }

  function apply() {
    document.documentElement.style.setProperty('--mobile-font-size', size + 'px');
  }

  function save() {
    try {
      localStorage.setItem(storageKey, size);
    } catch(error) {
      // Keep the current size when the browser disallows writes.
    }
  }

  apply();

  return {
    init: function() {
      var setting = $('<label>').addClass('font-size-setting').text(_('Font size')).prependTo('#wrapper');
      var select = $('<select>').attr('id', 'mobile-font-size').appendTo(setting);

      sizes.forEach(function(value) {
        $('<option>').val(value).text(value + ' px').appendTo(select);
      });
      select.val(size).on('keydown keyup', function(event) {
        event.stopPropagation();
      }).on('change', function() {
        size = Number(this.value);
        apply();
        save();
        if(Engine.activeModule === World) {
          World.centerMap();
        }
      });
    },

    save: save
  };
}());
