/* =========================================================
   STUDIO LINK ― script.js
   初心者の方でも分かるよう、各処理にコメントを入れています。
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

  /* -------------------------------------------------------
     1. スクロール演出（フェードイン／スライドイン）
     ・class="fade-in" "fade-in-left" "fade-in-right" が付いた要素が
       画面に入ったら "is-visible" を付けて表示します（CSS側でアニメ）
     ------------------------------------------------------- */
  const animTargets = document.querySelectorAll(".fade-in, .fade-in-left, .fade-in-right");

  // IntersectionObserver = 要素が画面に入ったかを監視する仕組み
  // ★ unobserve しないので、画面に入るたび（2回目・3回目も）毎回アニメします
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, index) {
      if (entry.isIntersecting) {
        // 少しずつ時間をずらして、順番に現れる演出にする
        const delay = (entry.target.dataset.delay || (index % 4) * 80);
        setTimeout(function () {
          entry.target.classList.add("is-visible");
        }, delay);
      } else {
        // 画面から外れたら元に戻す → 次に入ってきたとき再びアニメする
        entry.target.classList.remove("is-visible");
      }
    });
  }, { threshold: 0.12 });

  animTargets.forEach(function (el) { observer.observe(el); });


  /* -------------------------------------------------------
     1-2. 数字のカウントアップ
     ・class="count" data-count="120" の要素が画面に入ったら
       0 から目標の数字までパラパラと増えていきます
     ------------------------------------------------------- */
  const counters = document.querySelectorAll(".count");

  // 数字を 0 から目標値までカウントアップする関数
  function runCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1400; // アニメーション時間（ミリ秒）
    const startTime = performance.now();
    // 同じ要素で前回のアニメが残っていたら止める（重複防止）
    if (el._raf) cancelAnimationFrame(el._raf);

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out
      el.textContent = Math.round(target * eased);
      if (progress < 1) el._raf = requestAnimationFrame(tick);
    }
    el._raf = requestAnimationFrame(tick);
  }

  // ★ unobserve しないので、画面に入るたび（2回目・3回目も）カウントし直します
  const countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        runCount(entry.target);
      } else {
        entry.target.textContent = "0"; // 外れたら0に戻して再生に備える
      }
    });
  }, { threshold: 0.6 });
  counters.forEach(function (c) { countObserver.observe(c); });


  /* -------------------------------------------------------
     1-3. ヒーローのモックアップにマウス追従の視差（パララックス）
     ・マウスの位置に合わせてカードがわずかに動きます
     ------------------------------------------------------- */
  const heroVisual = document.querySelector(".hero__visual");
  const floats = document.querySelectorAll(".float-1, .float-2");
  if (heroVisual && window.matchMedia("(pointer:fine)").matches) {
    heroVisual.addEventListener("mousemove", function (e) {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;  // -0.5〜0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      floats.forEach(function (el, i) {
        const depth = (i + 1) * 14; // カードごとに動く量を変える
        el.style.transform = "translate(" + (x * depth) + "px," + (y * depth) + "px)";
      });
    });
    heroVisual.addEventListener("mouseleave", function () {
      floats.forEach(function (el) { el.style.transform = ""; });
    });
  }


  /* -------------------------------------------------------
     1-4. スクロールに連動する演出
     ・ページ最上部の進捗バーの幅を更新
     ・ヘッダーの見た目を少し締める
     ・追従する固定CTAバーの表示／非表示
     ------------------------------------------------------- */
  const progressBar = document.getElementById("scrollProgress");
  const header = document.querySelector(".header");
  const stickyCta = document.getElementById("stickyCta");
  const contactSection = document.getElementById("contact");

  function onScroll() {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    // 進捗バー
    if (progressBar) progressBar.style.width = (scrollTop / docHeight * 100) + "%";

    // ヘッダー
    if (header) header.classList.toggle("is-scrolled", scrollTop > 40);

    // 固定CTA：少しスクロールしたら表示。問い合わせ欄が見えたら隠す
    if (stickyCta) {
      const contactTop = contactSection ? contactSection.getBoundingClientRect().top : Infinity;
      const show = scrollTop > 600 && contactTop > window.innerHeight * 0.5;
      stickyCta.classList.toggle("is-show", show);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // 初期表示


  /* -------------------------------------------------------
     1-5. スマホ用ハンバーガーメニューの開閉
     ------------------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      navToggle.classList.toggle("is-open");
      nav.classList.toggle("is-open");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navToggle.classList.remove("is-open");
        nav.classList.remove("is-open");
      });
    });
  }


  /* -------------------------------------------------------
     2. よくある質問（FAQ）の開閉
     ------------------------------------------------------- */
  document.querySelectorAll(".faq__q").forEach(function (question) {
    question.addEventListener("click", function () {
      question.parentElement.classList.toggle("is-open");
    });
  });


  /* -------------------------------------------------------
     3. ヘッダー内リンクのスムーズスクロール時、ヘッダー高さ分を調整
     （sticky ヘッダーに隠れないように少し上に余白を取る）
     ------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      const id = link.getAttribute("href");
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          const top = target.getBoundingClientRect().top + window.pageYOffset - 70;
          window.scrollTo({ top: top, behavior: "smooth" });
        }
      }
    });
  });

});


/* ------------------------------------------