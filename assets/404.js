(function () {
  var isShare = /^\/r\/[A-Za-z0-9_-]{10,200}\/?$/.test(location.pathname);
  document.getElementById(isShare ? 'share' : 'notfound').classList.remove('hidden');
  if (!isShare) return;
  var name = new URLSearchParams(location.search).get('n');
  if (name) {
    // textContent, never innerHTML - the name comes from the URL.
    document.getElementById('shareTitle').textContent = name.slice(0, 120) + ' is waiting for you';
    document.title = name.slice(0, 120) + ' on Eat ABQ';
  }
})();
