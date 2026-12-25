(() => {
  'use strict';
  const {genres, gradeOK, grades, profile, recommendations} = window.CinderTaste;
  const films = window.CinderFilms;
  const byId = new Map(films.map(f => [f.imdbID, f]));
  const allGenres = [...new Set(films.flatMap(genres))].sort();
  const $ = sel => document.querySelector(sel);
  const main = $('#main'), modal = $('#modal');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {
    discover:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4Z"/>',
    foryou:'<path d="M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM19 2v6m-3-3h6m-2 12v4m-2-2h4"/>',
    ratings:'<path d="M4 20V10m8 10V4m8 16v-7" stroke-width="3.5"/>',
    watchlist:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
    search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
    sliders:'<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/>',
    shuffle:'<path d="M3 6h2q3 0 6 6t6 6h4m-4-4 4 4-4 4M3 18h2q2 0 4-3m5-7q1.5-2 3-2h4m-4-4 4 4-4 4"/>',
    undo:'<path d="m9 4-6 6 6 6M4 10h9c5 0 7 2 7 7v2"/>',
    skip:'<path d="m5 5 10 7-10 7zm14 0v14"/>',
    star:'<path fill="currentColor" d="m12 2 3.1 6.4 7 1-5 5 1.1 7-6.2-3.3-6.2 3.3 1.1-7-5-5 7-1Z"/>',
    next:'<path d="m9 5 7 7-7 7"/>', down:'<path d="m6 9 6 6 6-6"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>', check:'<path d="m4 12 5 5 11-11"/>',
    browse:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
    Good:'<circle cx="12" cy="12" r="9.5"/><path d="M8 14q4 5 8 0M8.5 9.4h.2m6.6 0h.2"/>',
    Okay:'<circle cx="12" cy="12" r="9.5"/><path d="M8.5 15h7M8.5 9.4h.2m6.6 0h.2"/>',
    Bad:'<circle cx="12" cy="12" r="9.5"/><path d="M8 16q4-5 8 0M8.5 9.4h.2m6.6 0h.2"/>'
  };
  function icon(k, size=19) {
    return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';
  }
  const tabs = {discover:'Discover', foryou:'For you', watchlist:'Watchlist', ratings:'My ratings'};
  const gradeNames = Object.keys(grades);
  const featured = ['tt6723592','tt9484998','tt2948372','tt1051906','tt10633456','tt5363618','tt6803046','tt9620292','tt6048922','tt7846844','tt2222042','tt8503618','tt8936646','tt9214832','tt10272386','tt7556122'];
  const fullOrder = [...new Set(featured.concat([...byId.keys()]))].filter(id => byId.has(id));
  const storage = 'cinder.browser.v1';
  const unique = (arr, accept) => [...new Set(Array.isArray(arr) ? arr.filter(accept) : [])];
  const valid = id => byId.has(id);
  function restore(data) {
    return {
      ratings:Object.fromEntries(Object.entries(data?.ratings || {}).filter(([id,r]) => valid(id) && gradeOK(r))),
      list:unique(data?.list, valid), skipped:unique(data?.skipped, valid),
      filters:unique(data?.filters, g => allGenres.includes(g)),
      order:[...new Set([...unique(data?.order,valid),...fullOrder])]
    };
  }
  let state, last = [], storageOff = false;
  function warn() { storageOff = true; $('#warning').hidden = false; }
  try {state = restore(JSON.parse(localStorage.getItem(storage)));} catch (_) {state = restore(); warn();}
  function persist() {
    if (!storageOff) {
      try {localStorage.setItem(storage, JSON.stringify(state));} catch (_) {warn();}
    }
  }
  let page, draft, flashTimer, ratingFilter = 'All', lastFocus, query = '', browseGenre = '';
  const queue = (filters = state.filters, allowSkipped = false) => state.order.filter(id =>
    !state.ratings[id] && (allowSkipped || !state.skipped.includes(id)) &&
    (!filters.length || genres(byId.get(id)).some(g => filters.includes(g))));
  const gradeCount = () => Object.keys(state.ratings).length;
  const run = str => {
    const m = parseInt(str, 10);
    return m ? [Math.floor(m/60)+'h', m%60 ? (m%60)+'m' : ''].join(' ').trim() : '';
  };
  function flash(text, undo=false) {
    clearTimeout(flashTimer);
    $('#notice').innerHTML = esc(text)+(undo ? '<button data-action="undo">Undo</button>' : '');
    flashTimer = setTimeout(() => { $('#notice').textContent=''; }, 3800);
  }
  function record() {
    last.push(JSON.stringify(state));
    if (last.length > 40) last.shift();
  }
  function commit(text,undo=true) {
    persist();
    if (modal.open) modal.close();
    render();
    if (text) flash(text,undo);
  }
  function undo() {
    if (!last.length) return;
    state = restore(JSON.parse(last.pop()));
    commit('Undone',false);
  }
  function grade(id, value) {
    if (!valid(id) || (!gradeOK(value) && value !== 'remove')) return;
    record();
    delete state.ratings[id];
    if (value !== 'remove') state.ratings[id] = value;
    state.skipped = state.skipped.filter(key => key !== id);
    if (value !== 'remove') state.list = state.list.filter(key => key !== id);
    commit(value === 'remove' ? 'Rating removed' : byId.get(id).Title+' · '+value);
  }
  const prints = new Map();
  function poster(film, lazy=true) {
    if (!prints.has(film.imdbID)) prints.set(film.imdbID,window.CinderArt.poster(film,esc));
    const img = film.Poster ? '<img class="art" alt="" referrerpolicy="no-referrer" loading="'+(lazy?'lazy':'eager')+'" src="'+esc(film.Poster)+'">' : '';
    return '<span class="cover" aria-hidden="true">'+prints.get(film.imdbID)+img+'</span>';
  }
  document.addEventListener('error', e => {
    if (e.target.classList?.contains('art')) e.target.remove();
  }, true);
  function metadata(film) {
    const score = film.imdbRating === 'N/A' ? '' : '<span class="score" title="IMDb rating in the original catalog">'+icon('star',15)+esc(film.imdbRating)+' <small>IMDb</small></span>';
    const age = film.Rated === 'N/A' ? '' : '<span class="age">'+esc(film.Rated)+'</span>';
    return '<div class="meta">'+[score,esc(film.Year),run(film.Runtime),age].filter(Boolean).join('<i></i>')+'</div>';
  }
  function actions(film) {
    const id = film.imdbID, saved = state.list.includes(id), current = state.ratings[id];
    return '<div class="actions"><div class="grades" role="group" aria-label="Rate '+esc(film.Title)+'">'+
      gradeNames.map(r => '<button class="grade '+r+'" data-action="rate" data-id="'+id+'" data-rating="'+r+'" aria-pressed="'+(current===r)+'">'+icon(r,23)+r+'</button>').join('')+
      '</div><div class="extras">'+(current ? '<button data-action="rate" data-rating="remove" data-id="'+id+'">'+icon('undo')+' Remove rating</button>' :
      '<button class="bookmark" data-action="bookmark" aria-pressed="'+saved+'" data-id="'+id+'">'+icon('watchlist',18)+(saved?'Saved':'Watchlist')+'</button>'+
      '<button data-action="skip" data-id="'+id+'">'+icon('skip',17)+' Haven’t seen it</button>')+'</div></div>';
  }
  function description(film) {
    const long = film.Title.length > 28 ? 'long' : film.Title.length > 16 ? 'medium' : '';
    return '<div class="info"><h1 class="'+long+'">'+esc(film.Title)+'</h1>'+metadata(film)+
      '<div class="tags">'+genres(film).map(g=>'<span>'+esc(g)+'</span>').join('')+'</div></div>'+
      '<p class="plot">'+esc(film.Plot==='N/A' ? 'Directed by '+film.Director+'.' : film.Plot)+'</p>';
  }
  function tile(film, note) {
    const r = state.ratings[film.imdbID];
    const sub = note || genres(film).slice(0,2).join(' · ') || film.Year;
    return '<button data-action="details" class="tile" data-id="'+film.imdbID+'">'+poster(film)+
      (r ? '<span class="badge '+r+'">'+icon(r,16)+r+'</span>' : state.list.includes(film.imdbID) ? '<span class="badge">'+icon('watchlist',15)+'</span>':'')+
      '<b>'+esc(film.Title)+'</b><small>'+esc(sub)+'</small></button>';
  }
  function grid(rows) { return '<div class="grid">'+rows.map(f=>tile(f)).join('')+'</div>'; }
  function blank(title, text, action, label) {
    return '<section class="empty"><img width="41" src="./mark.svg" alt=""><h2>'+esc(title)+'</h2><p>'+esc(text)+'</p><button class="primary" data-action="'+action+'">'+esc(label)+'</button></section>';
  }
  function discover() {
    const ids = queue(), f = state.filters;
    const filterName = !f.length ? 'All genres' : f.length <= 2 ? f.join(' + ') : f.length+' genres';
    const number = gradeCount();
    const tools = '<div class="toolbar"><button class="filter" data-action="filters">'+icon('sliders',17)+esc(filterName)+icon('down',15)+'</button>'+
      '<button data-action="shuffle" aria-label="Shuffle" class="shuffle" '+(ids.length<2?'disabled':'')+'>'+icon('shuffle',17)+'Shuffle</button>'+
      '<span class="tally"><b>'+number+'</b> rated</span><button class="square" aria-label="Undo last change" title="Undo last change" data-action="undo" '+(!last.length?'disabled':'')+'>'+icon('undo',19)+'</button></div>';
    if (!ids.length) {
      const skipped = queue(f,true).length;
      return tools+(skipped ? blank('That’s the end of the stack.', 'You skipped '+skipped+' '+(skipped===1?'movie':'movies')+' in this selection.', 'revisit', 'Revisit skipped movies') :
        f.length ? blank('You’ve rated every match.', 'Choose another genre to keep going.', 'clearGenres', 'See all genres') :
        blank('You rated the entire catalog.', 'Explore the genres you enjoyed most.', 'ratings', 'See my ratings'));
    }
    const film = byId.get(ids[0]);
    const stack = ids.slice(0,3).map((id, i) => '<div class="sheet sheet'+i+'">'+poster(byId.get(id),false)+'</div>').reverse().join('');
    const hero = '<article class="feature" style="--glow:'+window.CinderArt.color(film)+'"><div class="deck" data-id="'+film.imdbID+'">'+stack+'</div>'+
      '<div class="eyebrow"><span></span>Rate this movie</div>'+description(film)+actions(film)+'</article>';
    const next = '<section class="next"><div class="row"><h2>Up next</h2><a href="#browse">Browse all '+icon('next',16)+'</a></div>'+
      '<div class="rail">'+ids.slice(1,8).map(id => tile(byId.get(id))).join('')+'</div></section>';
    return tools+hero+(ids.length>1 ? next : '');
  }
  function forYou() {
    if (!gradeCount()) return blank('What do you like to watch?', 'Rate a movie and your first recommendations will appear here.', 'discover','Rate a movie');
    const picks = recommendations(films,state.ratings).slice(0,21);
    if (!picks.length) return blank('You’ve rated them all.', 'Look back at the films you liked.', 'ratings','My ratings');
    return '<div class="heading"><h1>For you</h1><p>Unrated picks based on your genre preferences. Ties go to the higher IMDb score.</p></div>'+
      '<div class="grid">'+picks.map(({film,reasons}) => tile(film, reasons.length ? 'You like '+reasons.slice(0,2).join(' & ') : '')).join('')+'</div>';
  }
  function list() {
    return !state.list.length ? blank('Your watchlist is empty.', 'Save a film with the bookmark. Rating it moves it to My ratings.', 'browse','Browse movies') :
      '<div class="heading"><h1>Watchlist</h1><p>Saved in this browser. Rating a movie moves it to My ratings.</p></div>'+grid(state.list.map(id=>byId.get(id)));
  }
  function ratings() {
    const entries = Object.entries(state.ratings).reverse();
    if (!entries.length) return blank('No ratings yet.', 'Your ratings and favorite genres will show up here.', 'discover', 'Start rating');
    const genreStats = profile(films, state.ratings);
    const graph = genreStats.length ? '<section class="chart"><h2>Genre preferences</h2><p>Good earns 2 points, Okay earns 1 and Bad earns 0. Each bar shows the share of possible points.</p><div class="bars">'+genreStats.map(s =>
      '<div><b>'+esc(s.genre)+' <small>('+s.count+')</small></b><meter min="0" max="1" value="'+s.score+'" aria-label="'+esc(s.genre)+'"></meter><strong>'+Math.round(s.score*100)+'%</strong></div>').join('')+'</div></section>' : '';
    const opts = ['All',...gradeNames].map(r => '<button data-action="gradeFilter" data-rating="'+r+'" aria-pressed="'+(ratingFilter===r)+'">'+r+' '+entries.filter(([,g])=>r==='All'||g===r).length+'</button>').join('');
    const filtered = entries.filter(([,g])=>ratingFilter==='All'||g===ratingFilter).map(([id])=>byId.get(id));
    return '<div class="heading"><h1>My ratings</h1><p>Select a movie to change your rating.</p></div>'+graph+'<div class="chips">'+opts+'</div>'+
      (filtered.length?grid(filtered):'<p>No movies with this rating yet.</p>');
  }
  function browse() {
    const rows = films.filter(f=>!browseGenre || genres(f).includes(browseGenre)).sort((a,b)=>a.Title.localeCompare(b.Title));
    return '<div class="heading row"><h1>All movies</h1><select id="genre" aria-label="Browse by genre"><option value="">All genres</option>'+
      allGenres.map(g => '<option '+(browseGenre===g?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></div>'+grid(rows);
  }
  const pages = {discover, ratings, foryou: forYou, watchlist:list, browse};
  function render() {
    const route = location.hash.slice(1);
    page = Object.hasOwn(pages, route) ? route : 'discover';
    document.title = (tabs[page]||'All movies')+' · Cinder';
    $('#nav').innerHTML = Object.entries(tabs).map(([id,title]) => '<a href="#'+id+'" '+
      ((page==='browse'?'discover':page)===id?'aria-current="page"':'')+'>'+icon(id)+title+'</a>').join('');
    main.innerHTML = pages[page]();
  }
  function navigate(to) {
    if (modal.open) modal.close();
    if (location.hash === '#'+to) { render(); window.scrollTo(0,0); }
    else location.hash = to;
  }
  function show(title, body, type='') {
    if (!modal.open) lastFocus = document.activeElement;
    modal.className = type;
    modal.innerHTML = '<div class="row"><h2 id="modalTitle">'+esc(title)+'</h2><button class="square" aria-label="Close" data-action="close">'+icon('close')+'</button></div>'+body;
    if (!modal.open) modal.showModal();
    modal.scrollTop=0;
  }
  function genreDialog() {
    show('Filter by genre', '<p>Choose any genres you enjoy. A film can match any of them.</p><div class="chips" id="filters">'+
      allGenres.map(g=>'<button data-action="toggleGenre" data-genre="'+esc(g)+'" aria-pressed="'+draft.includes(g)+'">'+esc(g)+'</button>').join('')+
      '</div><div class="row"><button data-action="resetDraft">Clear all</button><button class="primary" data-action="apply"></button></div>');
    draftCount();
  }
  function draftCount() {
    const count=queue(draft).length;
    $('#modal [data-action="apply"]').textContent = 'Show '+count+(count===1?' movie':' movies');
  }
  function detail(id) {
    const film = byId.get(id);
    if (!film) return;
    const credit = film.Director === 'N/A' ? '' : '<p class="credit">Directed by '+esc(film.Director)+'</p>';
    show('Movie details','<div class="details">'+poster(film,false)+description(film)+credit+actions(film)+'</div>','movie');
  }
  function find() {
    const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const q = normalize(query);
    const matches = films.filter(f=>normalize([f.Title, f.Director, f.Actors, f.Year].join(' ')).includes(q))
      .sort((a,b)=>Number(normalize(b.Title).startsWith(q))-Number(normalize(a.Title).startsWith(q))||a.Title.localeCompare(b.Title));
    $('#results').innerHTML = matches.length ? matches.map(f=>
      '<button class="result" data-action="details" data-id="'+f.imdbID+'"><span>'+esc(f.Title)+'<small>'+esc(f.Year)+' · '+esc(f.Director)+'</small></span>'+
      (state.ratings[f.imdbID] || '')+icon('next',16)+'</button>').join('') : '<p>No matching movies.</p>';
  }
  function search() {
    query = '';
    show('Find a movie','<input id="query" aria-label="Search by title, actor, director or year" placeholder="Title, actor, director or year" type="search" autocomplete="off"><section id="results"></section>');
    $('#query').focus();
    find();
  }
  function about() {
    show('How Cinder works','<p>Rate movies you’ve seen. Cinder uses your ratings across genres to suggest more films. Choose “Haven’t seen it” to skip one without changing your preferences.</p>'+
      '<p>Browse all movies to revisit a skipped film. You can edit a rating from My ratings or search for a title.</p>'+
      '<p>This edition uses '+films.length+' movies from the original Cinder catalog. IMDb scores reflect that snapshot. Posters load from Amazon when available.</p>'+
      '<p>Ratings, skips and your watchlist stay in this browser. Clearing site data erases them. There’s no sign-in or account sync.</p>');
  }
  $('#search').innerHTML = icon('search',18)+'<span>Search movies</span><kbd>/</kbd>';
  modal.addEventListener('close', () => {
    if (!modal.open) {
      modal.replaceChildren();
      if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
    }
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const box=modal.getBoundingClientRect();
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) modal.close();
  });
  document.addEventListener('input', event => {
    if (event.target.id==='query') { query=event.target.value; find(); }
  });
  document.addEventListener('change',event => {
    if (event.target.id==='genre') { browseGenre=event.target.value;render();$('#genre').focus({preventScroll:true}); }
  });
  document.addEventListener('click',event => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const {action,id,rating,genre} = el.dataset;
    switch (action) {
      case 'rate': grade(id,rating); break;
      case 'skip':
        record();
        if (!state.skipped.includes(id)) state.skipped.push(id);
        commit('Skipped '+byId.get(id).Title); break;
      case 'bookmark': {
        record();
        const wasSaved = state.list.includes(id);
        state.list = wasSaved ? state.list.filter(k=>k!==id) : [id,...state.list];
        commit(wasSaved ? 'Removed from watchlist' : 'Added to watchlist'); break;
      }
      case 'undo': undo(); break;
      case 'shuffle': {
        const first = queue()[0];
        record();
        const ids=state.order;
        for(let i=ids.length-1;i>0;i--) {
          const j=Math.floor(Math.random()*(i+1));
          [ids[i],ids[j]]=[ids[j],ids[i]];
        }
        if(queue()[0]===first) ids.push(...ids.splice(ids.indexOf(first),1));
        commit('Shuffled'); break;
      }
      case 'revisit': {
        record();
        const available = new Set(queue(state.filters,true));
        state.skipped = state.skipped.filter(k=>!available.has(k));commit('Skipped movies restored');break;
      }
      case 'details': detail(id); break;
      case 'about': about(); break;
      case 'search': search();break;
      case 'close': modal.close(); break;
      case 'filters': draft = [...state.filters]; genreDialog(); break;
      case 'resetDraft': draft=[];genreDialog();break;
      case 'toggleGenre':
        draft=draft.includes(genre) ? draft.filter(g=>g!==genre) : [...draft,genre];
        el.setAttribute('aria-pressed',draft.includes(genre));draftCount();break;
      case 'apply':
      case 'clearGenres':
        record();state.filters=action==='apply'?draft:[];commit('Genres updated');break;
      case 'gradeFilter': ratingFilter=rating;render();break;
      case 'discover': case 'ratings': case 'browse': navigate(action);break;
    }
  });
  document.addEventListener('keydown',event=>{
    if (event.key==='/' && !modal.open && !event.ctrlKey && !event.altKey && !event.metaKey) { event.preventDefault(); search(); }
  });
  window.addEventListener('hashchange',()=>{
    if (modal.open) modal.close();
    $('#notice').textContent='';ratingFilter='All';render(); window.scrollTo(0,0);
  });
  window.addEventListener('storage', event => {
    if (event.key===storage || event.key===null) {
      try {
        state=restore(JSON.parse(event.newValue)); last=[];
        modal.close(); render(); flash('Ratings refreshed');
      } catch (_) { warn(); }
    }
  });
  render();
})();
