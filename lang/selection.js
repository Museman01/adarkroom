var lang = (function () {
	var selected = 'zh_cn';
	var match = /(?:^\?|&)lang=([^&]*)/.exec(location.search);
	var requested;
	if (match) {
		try {
			requested = decodeURIComponent(match[1]);
		} catch (error) {
			// A malformed URL can still use the saved or default language.
		}
	}
	if (Object.prototype.hasOwnProperty.call(langs, requested)) {
		selected = requested;
		try {
			localStorage.lang = selected;
		} catch (error) {
			// The URL still sets the language when storage is unavailable.
		}
	} else {
		try {
			var saved = localStorage.lang;
			if (Object.prototype.hasOwnProperty.call(langs, saved)) {
				selected = saved;
			}
		} catch (error) {
			// Keep the default when storage is unavailable.
		}
	}
	document.documentElement.lang = selected.replace('_', '-');
	return selected;
}());
