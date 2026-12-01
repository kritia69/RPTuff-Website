(function () {
  // Sticky header shadow
  var header = document.querySelector('header.site');
  var onScroll = function () { header && header.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  var burger = document.querySelector('.burger');
  var menu = document.querySelector('.menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    menu.querySelectorAll('.has-sub > a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (window.innerWidth <= 900) { e.preventDefault(); a.parentElement.classList.toggle('expanded'); }
      });
    });
  }

  // Active nav item
  var page = document.body.getAttribute('data-page');
  document.querySelectorAll('.menu > li > a[data-nav]').forEach(function (a) {
    if (a.getAttribute('data-nav') === page) a.classList.add('active');
  });

  // Reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // Year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Pre-select product in enquiry form from ?product=
  var params = new URLSearchParams(location.search);
  var sel = document.querySelector('#enquiry select[name="product"]');
  if (sel && params.get('product')) {
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value === params.get('product')) sel.value = o.value; });
  }

  // Forms are saved to the "RPTuff Website Form Submissions" Google Sheet through a
  // Google Apps Script web app. Paste the web app URL (ends in /exec) here.
  var SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwQ_zTxZ6Ujr7zCCEaGus9MWRcjAfYs0i7QuK0oMJONoqt4WTNLbDPX2i0vLch4Fi8aYw/exec';

  function readFile(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(',')[1]); };
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  document.querySelectorAll('form[data-sheet]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var submitBtn = form.querySelector('button[type="submit"][value="send"]');
    function say(msg, ok) { if (status) { status.textContent = msg; status.className = 'form-status ' + (ok ? 'ok' : 'err'); } }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var file = data.get('resume_file');
      data.delete('resume_file');

      // WhatsApp button: open a pre-filled chat instead of saving.
      if (e.submitter && e.submitter.value === 'whatsapp') {
        var lines = [];
        data.forEach(function (v, k) { if (k !== 'form' && k !== 'website' && String(v).trim()) lines.push(k.replace(/_/g, ' ') + ': ' + String(v).trim()); });
        window.open('https://wa.me/919773355138?text=' + encodeURIComponent('Website enquiry\n\n' + lines.join('\n')), '_blank');
        return;
      }

      if (!SHEET_ENDPOINT) { say('Online form is not connected yet. Please call +91 97733 55138 or email info@rptuff.com.', false); return; }

      if (file && file.size) {
        if (file.size > 5 * 1024 * 1024) { say('Please attach a resume smaller than 5 MB.', false); return; }
        data.append('resume_name', file.name);
        data.append('resume_type', file.type);
        data.append('resume_data', await readFile(file));
      }

      submitBtn.disabled = true; var label = submitBtn.textContent; submitBtn.textContent = 'Sending…';
      try {
        await fetch(SHEET_ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
        form.reset();
        say('Thank you! We have received your details and will get back to you shortly.', true);
      } catch (err) {
        say('Sorry, something went wrong. Please call +91 97733 55138 or email info@rptuff.com.', false);
      } finally {
        submitBtn.disabled = false; submitBtn.textContent = label;
      }
    });
  });
})();
