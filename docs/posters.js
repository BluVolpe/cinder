// A local print for every movie, including when the original poster host is unavailable.
(() => {
  const palettes = [
    ['#113042','#86d3d8','#d9eae1'],['#491e43','#f78669','#ffdda2'],
    ['#1a1a20','#a4a7ac','#fbf3e1'],['#1e3a39','#9fc57a','#ffe485'],
    ['#301324','#cd3848','#ffbf84'],['#18265d','#497fd0','#7af7e2'],
    ['#683255','#e1a0bc','#fbdfbc'],['#344566','#bc6656','#ffb25e']
  ];
  const prints = {'tt6723592':[0,0], 'tt9484998':[1,1], 'tt2948372':[5,2],
    'tt1051906':[2,3], 'tt10633456':[3,4], 'tt5363618':[4,5],
    'tt6803046':[0,6], 'tt9620292':[6,3], 'tt6048922':[7,6]};
  function print(id) {
    const n = Number(id.slice(2));
    return prints[id] || [n % palettes.length, (n % 17) % 7];
  }
  const repeat = (count, fn) => Array.from({length:count}, (_, i) => fn(i)).join('');
  const skyline = (a, b) => repeat(25, i => {
    const y = Math.round(73 + 44*Math.sin(i*4.3) + i*1.2);
    return '<rect fill="'+a+'" x="'+i*10+'" y="'+y+'" width="11" height="200"/>' +
      repeat(6, k => '<path stroke="'+b+'" opacity=".38" d="M'+(i*10+2)+' '+(y+8+k*6)+'h4"/>');
  });
  const body = '<path d="M108 182l-7 36-4 47-10 8 18 1 10-46 8-23 6 30 10 36 13 1-4-9-5-43-8-43zM104 124l9-6q-10-25 4-28t8 26l9 7 10 3 11 42-5 23-6 1-6-40-1 41-40-1 4-42-9 30-4 18-6-4 9-53 4-12z"/>';
  function poster(film, esc) {
    const [p,motif] = print(film.imdbID), [dark,mid,lit] = palettes[p];
    const art = [
      () => '<g transform="translate(240,237) rotate(180)">'+skyline(dark,lit)+'</g><path fill="'+lit+'" d="M0 127L240 183V195L0 155Z"/><g transform="translate(0,102)">'+skyline(dark,mid)+'</g><g transform="translate(6,15) rotate(-9 120 180)" fill="'+lit+'">'+body+'</g><g fill="#091419" transform="translate(-12,2) rotate(-9 120 180)">'+body+'</g>',
      () => '<circle cx="150" cy="130" r="72" fill="'+lit+'"/><path fill="'+mid+'" d="M0 145l41-31 31 27 24-9 44 43 61-46 39 24v130H0"/><path fill="'+dark+'" d="M0 181l64-38 32 29 26-14 48 34 70-38v48H0"/>'+repeat(19,i=>'<path stroke="'+lit+'" stroke-width="2" d="M'+(110+9*Math.sin(i*11)-i)+' '+(205+4*i)+'h'+(61+2*i)+'"/>')+
        '<g fill="'+dark+'"><path d="M-5 352Q83 94 48 91Q80 105 11 352Z"/>'+repeat(9,i=>'<path transform="rotate('+i*40+' 48 91)" d="M48 91q24-51 81-19Q79 64 48 91Z"/>')+'</g>',
      () => repeat(10,i=>'<circle cx="120" cy="159" r="'+(118-10*i)+'" stroke="'+lit+'" opacity="'+(i/12)+'" stroke-width="3" fill="none"/>')+'<g transform="translate(6 19) rotate(43 120 187)" fill="'+dark+'">'+body+'</g>'+repeat(37,i=>'<circle cx="'+(i*134.6%240)+'" cy="'+(i*63.7%240)+'" r="'+(i%4+0.3)+'" fill="'+lit+'"/>'),
      () => '<path d="M17 324Q86 245 63 172C38 34 200 13 189 116L212 157L189 165Q193 212 146 204L189 313Z" fill="'+dark+'"/>'+repeat(17,i=>'<path fill="'+lit+'" opacity=".6" d="M'+(50+Math.sin(i*33)*17)+' '+(87+7*i)+'h'+(73+i*3)+'l-74 2h-50Z"/>'),
      () => '<circle cx="92" cy="92" r="52" fill="'+lit+'"/>'+repeat(7,i=>'<path d="M0 '+(197+i*23)+'Q110 '+(70+i*32)+' 240 '+(162+i*24)+'V360H0" fill="'+dark+'" opacity=".'+(i+2)+'"/>')+'<path fill="'+lit+'" d="M152 187v-26l19-12 25 12v26z"/><path d="M162 187v-19h8v19M143 163l27-19 34 17" fill="'+dark+'" stroke="'+dark+'" stroke-width="5"/>',
      () => repeat(24,i=>'<circle cx="120" cy="153" r="'+(109-i*4.4)+'" stroke="'+(i%3?dark:lit)+'" stroke-width="3" fill="none"/>')+'<circle fill="'+lit+'" cx="120" cy="153" r="23"/><circle fill="'+dark+'" cx="120" cy="153" r="5"/>',
      () => repeat(97,i=>'<circle cx="'+(i*179.6%240)+'" cy="'+(i*i*53.3%205)+'" r="'+(i%3/2+.3)+'" fill="'+lit+'"/>')+'<path d="M0 265l60-86 23 12 33 24 57-58 14 4 53-35v236H0Z" fill="'+dark+'"/><path fill="'+lit+'" opacity=".47" d="M98 76l-35 176 116 4-52-180z"/><ellipse cx="113" cy="76" rx="48" ry="7" fill="'+lit+'"/><g fill="'+dark+'" transform="translate(86 199) scale(.23)">'+body+'</g>'
    ][motif]();
    const title = film.Title.length;
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360"><defs><linearGradient id="g" x2=".2" y2="1"><stop stop-color="'+dark+'"/><stop offset=".52" stop-color="'+mid+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient></defs><rect width="240" height="360" fill="url(#g)"/>'+art+'</svg>';
    return '<span class="print" style="--ink:'+lit+';--shade:'+dark+'"><img alt="" src="data:image/svg+xml,'+encodeURIComponent(svg)+'"><strong style="font-size:'+(title<10?13:title<22?10:title<38?8:6.5)+'cqw">'+esc(film.Title)+'</strong></span>';
  }
  window.CinderArt = {poster, color: film => palettes[print(film.imdbID)[0]][1]};
})();
