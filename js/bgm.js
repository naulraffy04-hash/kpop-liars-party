/* ===== BACKGROUND MUSIC (K-pop playlist) =====
   Sunod-sunod na tumutugtog, paulit-ulit (loop) pagkatapos ng huling kanta, at may fade in / fade out ang bawat kanta.
   Sinusunod ang Music slider at Mute ng Settings. Nagsisimula pagkatapos ng unang pindot/tap (patakaran ng browser). */
(function () {
  "use strict";
  var TRACKS = [
    "https://www.dropbox.com/scl/fi/3bxb464t25h8ocdjj5v85/G-I-DLE-I-DO.mp3?rlkey=gdhr5yazoe2ewho3qulyg07l3&st=k6j0dbbc&raw=1",
    "https://www.dropbox.com/scl/fi/0yk7k3jdaxwofajn6u11v/aespa-KISS-N-TELL.mp3?rlkey=qz29mewntokrbx31xpxkwedqh&st=9mhbw4x9&raw=1",
    "https://www.dropbox.com/scl/fi/g8iflpa3h1heut7hxm0kw/aespa-LEMONADE.mp3?rlkey=z7nwcd0nyk9n4jazchiv5ils9&st=b7lxw7zv&raw=1",
    "https://www.dropbox.com/scl/fi/pma0wyjvg7ls0pi5emw4q/BABYMONSTER-CHOOM.mp3?rlkey=xsi5e8xibeplfgz2cvfggk4di&st=r02028n0&raw=1",
    "https://www.dropbox.com/scl/fi/3wuag0lzndz8zlglotr0m/BABYMONSTER-Ghost.mp3?rlkey=px83vrb5ndhg3zr54975ml4z7&st=cvnnu7g4&raw=1",
    "https://www.dropbox.com/scl/fi/2oxfd92s90v90fljj7ogk/BABYMONSTER-MOON.mp3?rlkey=ews2iuptyycca1i7jarmza6av&st=4r2xrf56&raw=1",
    "https://www.dropbox.com/scl/fi/35rq8p16s0jj2gjjnnn3e/BLACKPINK-Ready-For-Love-1.mp3?rlkey=g9hxch08yjrlkb11ifoda8gmb&st=961k40qn&raw=1",
    "https://www.dropbox.com/scl/fi/juqugvf5dydotg436i4w0/BLACKPINK-STAY.mp3?rlkey=j6ykmtbzns7o1nbxvzrscwmss&st=3cvzctvm&raw=1",
    "https://www.dropbox.com/scl/fi/ou83vzty8pu7x6lmatvu0/FIFTY-FIFTY-Higher.mp3?rlkey=juyxjyl19frf5jscorznziz3r&st=bd6zmk58&raw=1",
    "https://www.dropbox.com/scl/fi/35g5jdrhnoxd901a7wblf/FIFTY-FIFTY-SOS.mp3?rlkey=n0z5t18pfs01n5fjcybnp0yvo&st=g8h72v8q&raw=1",
    "https://www.dropbox.com/scl/fi/45jhl60kzj689j3swh26b/ILLIT-It-s-Me.mp3?rlkey=m4gpoj70sxlbx1vctikmnsoho&st=w5ps2uhq&raw=1",
    "https://www.dropbox.com/scl/fi/3u0g2qunz25jlyb5ylvy4/ILLIT-NOT-CUTE-ANYMORE.mp3?rlkey=ubugx5n8rlz7ibmfl8srtl8ur&st=dgyq8mqp&raw=1",
    "https://www.dropbox.com/scl/fi/093bvx2xbh7ns4uzdxgnp/IVE-LOVE-DIVE.mp3?rlkey=pm9ws3qc9v8dv7ce1mfjggxuw&st=5hqaookg&raw=1",
    "https://www.dropbox.com/scl/fi/qbwsa4z8m19vm8oye92ba/JENNIE-Someone-to-Hold-from-the-Netflix-Film-Steps.mp3?rlkey=4836uqipfnl7veagjojhdngmb&st=ktdb11w0&raw=1",
    "https://www.dropbox.com/scl/fi/wd64lgy7vsigwppuo8w2u/JENNIE-FALLEN-ANGEL.mp3?rlkey=xzyp2hw3f3321gph7dwtpfgwn&st=7x0u2vp8&raw=1",
    "https://www.dropbox.com/scl/fi/zpdzqtubsrg4g57ullgt4/JEON-SOMI-Ice-Cream.mp3?rlkey=ib5c7jrmrbami1j4wnuulqdlj&st=g0m84b5v&raw=1",
    "https://www.dropbox.com/scl/fi/id3fycm9ru4cf1atln0g4/JEON-SOMI-XOXO.mp3?rlkey=7tzka2gp8i8rxrfbmrwgmjc2r&st=k7f29118&raw=1",
    "https://www.dropbox.com/scl/fi/6vvmajk898nah5vongmeh/KATSEYE-I-m-Pretty.mp3?rlkey=88lwrxqo9ku7njapfx48hczw4&st=xjkjlthp&raw=1",
    "https://www.dropbox.com/scl/fi/fk7meevvaog2cvzj1ue5u/KATSEYE-That-Way.mp3?rlkey=5lg0f02d76r6w5btybupigekv&st=p8q763la&raw=1",
    "https://www.dropbox.com/scl/fi/h7csrpquql65pkwcdz0ne/KATSEYE-Tonight-I-Might.mp3?rlkey=9z8p93nb21t0dqskbf32kwrt4&st=3zuta4lp&raw=1",
    "https://www.dropbox.com/scl/fi/m2kozc86u54lzwnpt7ab9/KiiiKiii-I-DO-ME.mp3?rlkey=8kpwcxbb4g1dxhcte4x9kzgps&st=vkkoz5dl&raw=1",
    "https://www.dropbox.com/scl/fi/4x5hce11dbocsrig1igcw/LE-SSERAFIM-BOOMPALA.mp3?rlkey=bk9kivnebm5sfv0uo279xnbpx&st=wkwztjoh&raw=1",
    "https://www.dropbox.com/scl/fi/mxy1q64c0pz6waoirbfa6/MEOVV-Favorite-song.mp3?rlkey=mfntvzfn9tzp7pspbvp5d9ufa&st=6uan2rfu&raw=1",
    "https://www.dropbox.com/scl/fi/1nkqzvx4p42ne5dvbvouy/MEOVV-LIT-RIGHT-NOW.mp3?rlkey=3mmwavm6gr1pfcst29eqah0vb&st=w8nygxq8&raw=1",
    "https://www.dropbox.com/scl/fi/66nnoxj053yqwzw67v2is/MEOVV-Revenge.mp3?rlkey=155hxt59f9sr7s0cz1wh11ubp&st=equfova7&raw=1",
    "https://www.dropbox.com/scl/fi/fut9vv7b1rgv62a2a0wz5/NewJeans-How-Sweet.mp3?rlkey=yafe4m4mq1ep3yxoz9ep9m85c&st=vaxkuxsu&raw=1",
    "https://www.dropbox.com/scl/fi/ozwhydq6hjkw5g6vtsdvu/NewJeans-OMG.mp3?rlkey=wxbk7agy3jwhgf6oysh526xzf&st=pq2t1y43&raw=1",
    "https://www.dropbox.com/scl/fi/zdkqab1sbvvg77nhia1fo/NMIXX-Love-Is-Lonely.mp3?rlkey=qjz3vsxrzmhqs0f7d01qg6oeu&st=cmvy8q8b&raw=1",
    "https://www.dropbox.com/scl/fi/jkf5i40s54ynfdblsld2m/RESCENE-LOVE-ATTACK.mp3?rlkey=ecz0th4lt03yhzhr8w3irmu1e&st=mttbbpdr&raw=1",
    "https://www.dropbox.com/scl/fi/o26kr76ddgm7jaq2pxrpv/ROS-dance-all-night.mp3?rlkey=xbbs3i1rvaqq9ft3ukeecu801&st=t7sqv0a8&raw=1",
    "https://www.dropbox.com/scl/fi/a9zdvaun47e3n628jzc4t/TWICE-TT.mp3?rlkey=232eyxi6qc9b4jstr7gn1731x&st=uuamkio6&raw=1",
    "https://www.dropbox.com/scl/fi/u5hwtgphtgpv315w7mvdd/XG-NEW-DANCE.mp3?rlkey=paejpd3orzf33d17smme6vd3x&st=ol8wjj8b&raw=1",
    "https://www.dropbox.com/scl/fi/4e8t5rh4ouubxqrslrz1k/XG-DEPENDS.mp3?rlkey=g3kwoslmcuida584grcqb9tkb&st=pes54bt3&raw=1",
    "https://www.dropbox.com/scl/fi/u7cuffa0b8ekdn1yu51em/TWICE-What-is-Love.mp3?rlkey=qw1ik3a53x82df3wt8s2xgo6s&st=r5ntqi7x&raw=1"
  ];
  var FADE_IN = 3; /* segundo */
  var FADE_OUT = 3; /* segundo */

  /* hudyat sa settings.js na ito na ang bahala sa music (patayin ang gawa-sa-code na tunog) */
  window.KPL_BGM = true;

  var a = new Audio();
  a.preload = "auto";
  var idx = 0,
    armed = false,
    fails = 0,
    gaveUp = false,
    fadeStart = 0;

  function vol() {
    var s = window.KPL_SET;
    var m = s && s.v ? +s.v.music || 0 : 35;
    return Math.max(0, Math.min(1, m / 100));
  }
  function want() {
    var on = typeof sndOn === "undefined" ? true : !!sndOn;
    return armed && !gaveUp && vol() > 0 && on && !document.hidden;
  }
  function play() {
    fadeStart = Date.now();
    a.volume = 0;
    var p = a.play();
    if (p && p.catch) p.catch(function () {});
  }
  function load(i) {
    idx = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length;
    a.src = TRACKS[idx];
  }
  function next() {
    load(idx + 1); /* pagkatapos ng huli, balik sa una */
    if (want()) play();
  }

  a.addEventListener("ended", next);
  a.addEventListener("playing", function () {
    fails = 0;
  });
  a.addEventListener("error", function () {
    /* hindi ma-load ang kantang ito: lumaktaw; kapag lahat pumalya, tumigil na */
    if (++fails >= TRACKS.length) {
      gaveUp = true;
      return;
    }
    setTimeout(next, 400);
  });

  function tick() {
    if (!want()) {
      if (a.src && !a.paused) a.pause();
      return;
    }
    if (!a.src) load(0);
    if (a.paused && !a.ended) play();
    var fin = Math.min(1, (Date.now() - fadeStart) / (FADE_IN * 1000));
    var fout = 1;
    if (isFinite(a.duration) && a.duration > 0) fout = Math.min(1, Math.max(0, (a.duration - a.currentTime) / FADE_OUT));
    a.volume = Math.max(0, Math.min(1, vol() * Math.min(fin, fout)));
  }

  var arm = function () {
    armed = true;
    tick();
  };
  addEventListener("pointerdown", arm, { once: true });
  addEventListener("keydown", arm, { once: true });
  document.addEventListener("visibilitychange", tick);
  setInterval(tick, 100); /* sinusundan ang Music slider, Mute all at HUD sound button */
})();
