// Latest Facebook posts, written hourly to news/posts.json by the hhh-facebook-sync Lambda.
// If they can't be loaded, Facebook's own page box shows instead.
(function () {
  var list = document.getElementById('news-posts');
  var fallback = document.getElementById('news-fallback');

  function add(parent, tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function isFacebook(url) {
    return /^https:\/\/www\.facebook\.com\//.test(url);
  }

  function render(post, index) {
    var article = add(list, 'article', 'post' + (index === 0 ? ' post--lead' : '') + (post.photo ? '' : ' post--text'));
    if (post.photo) {
      var img = add(article, 'img', 'post__photo');
      img.alt = 'Photo from this post';
      img.loading = 'lazy';
      img.src = post.photo;
    }
    var body = add(article, 'div');
    var when = new Date(post.date.replace(/\+0000$/, 'Z'));
    var time = add(body, 'time', '', when.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York'
    }));
    time.dateTime = when.toISOString();
    add(body, 'p', 'post__text', post.text);
    if (isFacebook(post.url)) {
      var link = add(body, 'a', '', 'See this post on Facebook');
      link.href = post.url;
      link.target = '_blank';
      link.rel = 'noopener';
    }
  }

  function showFallback() {
    list.hidden = true;
    fallback.hidden = false;
  }

  fetch('news/posts.json')
    .then(function (r) {
      if (!r.ok) throw new Error('No posts file');
      return r.json();
    })
    .then(function (feed) {
      if (!feed.posts.length) throw new Error('No posts');
      feed.posts.forEach(render);
      list.classList.remove('news--loading');
    })
    .catch(showFallback);
})();
