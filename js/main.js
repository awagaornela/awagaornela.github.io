(function () {
  "use strict";
  var M = window.MEDIAS || {};
  var local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var estVideo = function (f) { return /\.(mp4|webm)$/i.test(f); };

  /* Menu mobile */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  function ouvrirMenu(oui) {
    menu.classList.toggle("ouvert", oui);
    burger.setAttribute("aria-expanded", String(oui));
    burger.textContent = oui ? "Fermer" : "Menu";
  }
  burger.addEventListener("click", function () { ouvrirMenu(!menu.classList.contains("ouvert")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) ouvrirMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("ouvert")) { ouvrirMenu(false); burger.focus(); }
  });

  /* Vérifie qu'un fichier listé dans medias.js est bien présent */
  function existe(src) {
    if (location.protocol !== "file:") {
      return fetch(src, { method: "HEAD" }).then(function (r) { return r.ok; }, function () { return false; });
    }
    return new Promise(function (fin) {
      var el = estVideo(src) ? document.createElement("video") : new Image();
      el.onload = el.onloadedmetadata = function () { fin(true); };
      el.onerror = function () { fin(false); };
      el.src = src;
    });
  }
  function presents(liste, dossier) {
    liste = (liste || []).map(function (m) { return Object.assign({}, m, { src: dossier + encodeURIComponent(m.fichier) }); });
    return Promise.all(liste.map(function (m) { return existe(m.src); }))
      .then(function (ok) { return liste.filter(function (_, i) { return ok[i]; }); });
  }

  /* Carrousel qui glisse : sert aux photos de l'accueil et aux images des projets */
  function carrousel(racine, secondes) {
    var pile = racine.querySelector(".pile");
    var commandes = racine.querySelector(".commandes");
    var segments = racine.querySelector(".segments");
    var bouton = racine.querySelector(".lecture");
    var vues = Array.prototype.slice.call(pile.children);
    var courant = -1;
    racine.style.setProperty("--duree", secondes + "s");

    if (vues.length < 2) {
      if (vues[0]) vues[0].classList.add("active");
      return;
    }

    var reperes = vues.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Image " + (i + 1) + " sur " + vues.length);
      b.appendChild(document.createElement("span"));
      b.addEventListener("click", function () { if (i !== courant) afficher(i); });
      segments.appendChild(b);
      return b;
    });

    function afficher(i) {
      var ancien = courant;
      courant = i;
      if (vues[i].classList.contains("sortie")) { // remise à droite avant de glisser
        vues[i].classList.remove("sortie");
        void vues[i].offsetWidth;
      }
      vues.forEach(function (v, k) {
        v.classList.toggle("sortie", k === ancien && k !== i);
        v.classList.toggle("active", k === i);
        v.setAttribute("aria-hidden", String(k !== i));
      });
      reperes.forEach(function (b, k) {
        b.classList.remove("active");
        b.classList.toggle("vue", k < i);
        if (k === i) { void b.offsetWidth; b.classList.add("active"); b.setAttribute("aria-current", "true"); }
        else b.removeAttribute("aria-current");
      });
    }
    // La barre de progression sert d'horloge : quand elle est pleine, on passe à la suite.
    segments.addEventListener("animationend", function () {
      var suivant = (courant + 1) % vues.length;
      var img = vues[suivant].matches("img") ? vues[suivant] : vues[suivant].querySelector("img");
      var aller = function () { afficher(suivant); };
      (img && img.decode ? img.decode() : Promise.resolve()).then(aller, aller);
    });
    function pause(oui) {
      racine.classList.toggle("pause", oui);
      bouton.setAttribute("aria-label", oui ? "Reprendre le défilement" : "Mettre le défilement en pause");
    }
    bouton.addEventListener("click", function () { pause(!racine.classList.contains("pause")); });

    var depart = 0;
    pile.addEventListener("touchstart", function (e) { depart = e.touches[0].clientX; }, { passive: true });
    pile.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - depart;
      if (Math.abs(dx) > 40) afficher((courant + (dx < 0 ? 1 : vues.length - 1)) % vues.length);
    });

    // Rien ne défile tant que le carrousel n'est pas à l'écran
    new IntersectionObserver(function (e) {
      racine.classList.toggle("hors-ecran", !e[e.length - 1].isIntersecting);
    }).observe(racine);

    commandes.hidden = false;
    pause(calme);
    afficher(0);
    void pile.offsetWidth;
    pile.classList.add("prete");
  }

  /* Photos de l'accueil */
  var photos = document.querySelector(".photos");
  presents(M.photos, "assets/photos/").then(function (liste) {
    if (!liste.length) {
      if (!local) return; // en ligne, cadre uni sans texte
      liste = [1, 2, 3].map(function (n) { return { attente: "Photo " + n + " d'Ornela" }; });
    }
    var pile = photos.querySelector(".pile");
    liste.forEach(function (p) {
      var el;
      if (p.attente) {
        el = document.createElement("div");
        el.className = "attente";
        el.textContent = p.attente;
      } else {
        el = new Image();
        el.alt = p.description || "";
        el.decoding = "async";
        if (p.cadrage) el.style.objectPosition = p.cadrage;
        el.src = p.src;
      }
      pile.appendChild(el);
    });
    carrousel(photos, M.secondesParPhoto || 3);
  });

  /* Projets : même carrousel, plus lent pour laisser le temps de lire */
  document.querySelectorAll(".vues").forEach(function (v) { carrousel(v, M.secondesParProjet || 5); });

  /* Vidéo d'un projet : extraits muets en boucle, comme un GIF, seulement à l'écran */
  document.querySelectorAll(".clip").forEach(function (clip) {
    var video = clip.querySelector("video");
    var bouton = clip.querySelector(".lecture");
    var arret = calme, visible = false;
    function maj() {
      clip.classList.toggle("pause", arret);
      bouton.setAttribute("aria-label", arret ? "Lancer la vidéo" : "Mettre la vidéo en pause");
      if (visible && !arret) video.play().catch(function () {}); else video.pause();
    }
    bouton.addEventListener("click", function () { arret = !arret; maj(); });
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; maj(); }, { threshold: 0.25 }).observe(clip);
    maj();
  });

  /* Agrandir une image ou lire une vidéo de projet */
  var loupe = document.querySelector(".loupe");
  var grande = loupe.querySelector("img");
  var film = loupe.querySelector("video");
  function ouvrirLoupe(estFilm) {
    grande.hidden = estFilm;
    film.hidden = !estFilm;
    loupe.setAttribute("aria-label", estFilm ? "Vidéo du projet" : "Image agrandie");
    loupe.showModal();
    loupe.scrollTop = 0;
  }
  document.querySelectorAll(".agrandir:not([data-video])").forEach(function (b) {
    b.addEventListener("click", function () {
      var img = b.querySelector("img");
      grande.src = b.dataset.grand || img.getAttribute("src");
      grande.alt = img.alt;
      loupe.classList.toggle("haute", !!b.dataset.grand);
      ouvrirLoupe(false);
    });
  });
  document.querySelectorAll("[data-video]").forEach(function (b) {
    b.addEventListener("click", function () {
      film.src = b.dataset.video;
      ouvrirLoupe(true);
      film.play().catch(function () {});
    });
  });
  loupe.addEventListener("click", function (e) { if (e.target !== grande && e.target !== film) loupe.close(); });
  loupe.addEventListener("close", function () { film.pause(); film.removeAttribute("src"); film.load(); });

  /* GIFs : bande qui défile en continu, et que l'on peut faire glisser */
  var section = document.getElementById("videos");

  /* Reels Instagram : lecteur officiel, chargé seulement à l'approche de la section */
  var reels = (M.instagram || []).map(function (lien) {
    var m = /instagram\.com\/(?:[\w.]+\/)?(reel|p|tv)\/([\w-]+)/.exec(lien);
    return m && "https://www.instagram.com/" + m[1] + "/" + m[2] + "/embed/";
  }).filter(Boolean);
  if (reels.length) {
    var rangee = section.querySelector(".reels");
    rangee.hidden = false;
    section.classList.add(reels.length > 2 ? "reels-rangee" : "avec-reels");
    var cadres = reels.map(function (src, i) {
      var f = document.createElement("iframe");
      f.title = "Vidéo Instagram " + (i + 1);
      f.setAttribute("scrolling", "no");
      f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      rangee.appendChild(f);
      return f;
    });
    new IntersectionObserver(function (e, o) {
      if (!e.some(function (x) { return x.isIntersecting; })) return;
      cadres.forEach(function (f, i) { f.src = reels[i]; });
      o.disconnect();
    }, { rootMargin: "500px" }).observe(rangee);
    // Navigation : points et flèches, seulement quand la rangée dépasse l'écran
    var nav = section.querySelector(".reels-nav");
    var fige = false, dessus = false, aLEcran = false;
    var figer = function () { fige = true; };
    var reste = function () { return rangee.scrollWidth - rangee.clientWidth; };
    var pas = function () { return cadres[1] ? cadres[1].offsetLeft - cadres[0].offsetLeft : 1; };
    var position = function () {
      return rangee.scrollLeft >= reste() - 10 ? cadres.length - 1 : Math.round(rangee.scrollLeft / pas());
    };
    var aller = function (i) {
      i = (i + cadres.length) % cadres.length;
      rangee.scrollTo({ left: Math.min(i * pas(), reste()), behavior: calme ? "auto" : "smooth" });
    };
    var points = cadres.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Vidéo " + (i + 1) + " sur " + cadres.length);
      b.appendChild(document.createElement("span"));
      b.addEventListener("click", function () { figer(); aller(i); });
      nav.querySelector(".segments").appendChild(b);
      return b;
    });
    var majNav = function () {
      nav.hidden = reste() < 10;
      var p = position();
      points.forEach(function (b, i) { b.classList.toggle("active", i === p); });
    };
    var fleches = nav.querySelectorAll(".fleche");
    // Au bout de la rangée plusieurs vidéos sont visibles : "précédent" recule d'un cran réel
    fleches[0].addEventListener("click", function () {
      figer();
      if (rangee.scrollLeft < 10) aller(cadres.length - 1);
      else aller(Math.ceil((rangee.scrollLeft - 10) / pas()) - 1);
    });
    fleches[1].addEventListener("click", function () {
      figer();
      if (rangee.scrollLeft >= reste() - 10) aller(0);
      else aller(Math.floor((rangee.scrollLeft + 10) / pas()) + 1);
    });
    rangee.addEventListener("scroll", majNav, { passive: true });
    new ResizeObserver(majNav).observe(rangee);

    // Elle avance seule, et s'arrête dès qu'on y touche ou qu'on lit une vidéo
    ["touchstart", "wheel", "keydown"].forEach(function (n) { rangee.addEventListener(n, figer, { passive: true }); });
    rangee.addEventListener("pointerenter", function () { dessus = true; });
    rangee.addEventListener("pointerleave", function () { dessus = false; });
    window.addEventListener("blur", function () { if (rangee.contains(document.activeElement)) figer(); });
    new IntersectionObserver(function (e) { aLEcran = e[e.length - 1].isIntersecting; }, { threshold: 0.4 }).observe(rangee);
    if (!calme) setInterval(function () {
      if (fige || dessus || !aLEcran || document.hidden || reste() < 10) return;
      if (rangee.scrollLeft >= reste() - 10) aller(0);
      else aller(Math.floor((rangee.scrollLeft + 10) / pas()) + 1);
    }, 4000);

    // Instagram indique la hauteur exacte de chaque lecteur
    window.addEventListener("message", function (e) {
      if (e.origin !== "https://www.instagram.com") return;
      var d;
      try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch (x) { return; }
      if (!d || d.type !== "MEASURE" || !d.details || !(d.details.height > 200)) return;
      cadres.forEach(function (f) { if (f.contentWindow === e.source) f.style.height = Math.min(d.details.height, 1200) + "px"; });
    });
  }

  presents(M.gifs, "assets/gifs/").then(function (liste) {
    if (!liste.length && reels.length) { // seulement des reels : pas de bande de GIFs
      section.querySelector(".piste").hidden = true;
      section.querySelector(".pause-bouton").hidden = true;
      return;
    }
    if (!liste.length) {
      if (!local) { // en ligne, pas de section vide
        section.hidden = true;
        document.querySelectorAll('a[href="#videos"]').forEach(function (a) { a.hidden = true; });
        return;
      }
      liste = ["Officine", "Conseil", "Dermo"].map(function (t, i) { return { vide: "GIF " + (i + 1), titre: t }; });
      section.querySelector(".aide").hidden = false;
    }
    var piste = section.querySelector(".piste");
    var bouton = section.querySelector(".pause-bouton");

    function vignette(g, copie) {
      var f = document.createElement("figure"), m;
      if (g.vide) {
        m = document.createElement("div");
        m.className = "vide";
        m.textContent = g.vide;
      } else if (estVideo(g.src)) {
        m = document.createElement("video");
        m.muted = m.loop = m.playsInline = true;
        m.autoplay = !calme;
        m.setAttribute("aria-label", g.titre || "Vidéo");
      } else {
        m = new Image();
        m.loading = "lazy";
        m.alt = "";
        m.draggable = false;
      }
      if (g.src) m.src = g.src;
      f.appendChild(m);
      if (g.titre) {
        var c = document.createElement("figcaption");
        c.textContent = g.titre;
        f.appendChild(c);
      }
      if (copie) f.setAttribute("aria-hidden", "true");
      return f;
    }
    function ajouter(copie) { liste.forEach(function (g) { piste.appendChild(vignette(g, copie)); }); }

    ajouter(false);
    if (calme) { bouton.hidden = true; return; }
    ajouter(true);
    var boucle = function () { return piste.children[liste.length].offsetLeft - piste.children[0].offsetLeft; };
    for (var n = 0; n < 12 && piste.scrollWidth < boucle() + Math.max(innerWidth, 2560) + 300; n++) ajouter(true);

    var position = 0, avant = 0, visible = false, survol = false, touche = false, arret = false;
    function image(t) {
      if (!visible) return;
      var dt = Math.min((t - avant) / 1000, 0.1);
      avant = t;
      var b = boucle();
      // l'utilisateur a fait défiler lui-même : on repart de sa position
      if (Math.abs(piste.scrollLeft - position) > 2) position = piste.scrollLeft;
      if (!survol && !touche && !arret) position += (M.vitesseGifs || 45) * dt;
      if (position >= b && !touche) position -= b;
      if (!touche && Math.abs(piste.scrollLeft - position) > 0.01) piste.scrollLeft = position;
      requestAnimationFrame(image);
    }
    new IntersectionObserver(function (e) {
      var v = e[e.length - 1].isIntersecting;
      if (v && !visible) { visible = true; avant = performance.now(); requestAnimationFrame(image); }
      visible = v;
    }).observe(piste);

    piste.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") survol = true; });
    piste.addEventListener("pointerleave", function () { survol = false; });
    piste.addEventListener("touchstart", function () { touche = true; }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (n) {
      piste.addEventListener(n, function () { setTimeout(function () { touche = false; }, 900); });
    });
    bouton.addEventListener("click", function () {
      arret = !arret;
      bouton.textContent = arret ? "Reprendre le défilement" : "Mettre en pause";
      piste.querySelectorAll("video").forEach(function (v) { if (arret) v.pause(); else v.play(); });
    });
  });

  /* Formulaire de contact */
  var formulaire = document.querySelector(".formulaire");
  var etat = formulaire.querySelector(".etat");
  var envoyer = formulaire.querySelector("button");
  var cle = (M.cleFormulaire || "").trim();
  var adresse = formulaire.getAttribute("action").replace("mailto:", "");
  formulaire.querySelector(".note-formulaire").hidden = !cle;
  function annoncer(texte, erreur) {
    etat.textContent = texte;
    etat.classList.toggle("erreur", !!erreur);
  }
  formulaire.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(formulaire);
    var nom = d.get("name").trim(), email = d.get("email").trim(), message = d.get("message").trim();
    if (!nom || !message) { annoncer("Merci de remplir votre nom et votre message.", true); return; }
    var sujet = "Portfolio : message de " + nom;

    if (!cle) {
      location.href = "mailto:" + adresse + "?subject=" + encodeURIComponent(sujet) +
        "&body=" + encodeURIComponent(message + "\n\n" + nom + "\n" + email);
      annoncer("Votre messagerie s'ouvre avec le message prêt à envoyer. Si rien ne se passe, écrivez-moi à " + adresse + ".");
      return;
    }

    envoyer.disabled = true;
    annoncer("Envoi en cours…");
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: cle, subject: sujet, from_name: "Portfolio Ornela Awaga",
        name: nom, email: email, message: message, botcheck: d.has("botcheck")
      })
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(); });
    }).then(function () {
      formulaire.reset();
      annoncer("Merci " + nom + ", votre message est bien parti. Je vous réponds rapidement.");
    }).catch(function () {
      annoncer("Le message n'est pas parti. Réessayez, ou écrivez-moi à " + adresse + ".", true);
    }).then(function () { envoyer.disabled = false; });
  });

  /* Le graphique se remplit quand il arrive à l'écran */
  var graphe = document.querySelector(".graphe");
  new IntersectionObserver(function (e, o) {
    if (e.some(function (x) { return x.isIntersecting; })) { graphe.classList.add("vu"); o.disconnect(); }
  }, { threshold: 0.3 }).observe(graphe);
})();
