// Apply the saved look before first paint so there's no flash of the default theme.
try { var t = localStorage.getItem('eatabq-theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) {}
