// SNS Industries: small helpers (mobile menu, footer year, hide missing photos)
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    // Close the menu after tapping a link (mobile)
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      }
    });
  }

  // Thank-you page: show the enquiry reference number
  var refBox = document.getElementById('enq-ref');
  if (refBox) {
    var ref = new URLSearchParams(location.search).get('ref');
    if (ref && /^ENQ-[0-9]{8}-[0-9]{6}-[A-F0-9]{4}$/.test(ref)) {
      refBox.querySelector('strong').textContent = ref;
      refBox.hidden = false;
    }
  }

  // ---------- Document request dialog (Credentials page) ----------
  var dlg = document.getElementById('doc-dialog');
  if (dlg) {
    var dform = document.getElementById('doc-form');
    var docName = document.getElementById('doc-name');
    var subject = document.getElementById('doc-subject');
    var mailto = document.getElementById('doc-mailto');
    function setDoc(name) {
      docName.value = name || '';
      subject.value = 'Document request: ' + (name || 'document') + ' (snsindustries.co.in)';
      mailto.href = 'mailto:support@snsindustries.co.in?subject=' +
        encodeURIComponent('Document request: ' + (name || '')) +
        '&body=' + encodeURIComponent('Document: ' + (name || '') + '\nName:\nCompany:\nPhone:\nPurpose:\n');
    }
    function openDlg(name) {
      setDoc(name);
      dform.querySelectorAll('.field').forEach(function (f) { f.classList.remove('invalid'); var e = f.querySelector('.err'); if (e) e.remove(); });
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      (name ? document.getElementById('dr-name') : docName).focus();
    }
    function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    document.querySelectorAll('.req-doc').forEach(function (b) {
      b.addEventListener('click', function () { openDlg(b.getAttribute('data-doc')); });
    });
    dlg.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeDlg); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });   // click outside the box
    docName.addEventListener('input', function () { setDoc(docName.value); });
    dform.addEventListener('submit', function (ev) {
      var first = null;
      dform.querySelectorAll('[required]').forEach(function (el) {
        var f = el.closest('.field'); f.classList.remove('invalid');
        var old = f.querySelector('.err'); if (old) old.remove();
        var v = el.value.trim(), msg = '';
        if (!v) msg = 'This field is required.';
        else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Please enter a valid email address.';
        else if (el.type === 'tel' && !/^[0-9+\-\s()]{7,20}$/.test(v)) msg = 'Please enter a valid phone number.';
        if (msg) { f.classList.add('invalid'); var e = document.createElement('div'); e.className = 'err'; e.textContent = msg; f.appendChild(e); if (!first) first = el; }
      });
      if (first) { ev.preventDefault(); first.focus(); return; }
      var btn = dform.querySelector('.btn-submit'); btn.disabled = true; btn.textContent = 'Sending…';
    });
  }

  // ---------- Credentials: closed on load, opens from its heading or the menu link ----------
  var fold = document.getElementById('credentials-fold');
  if (fold) document.querySelectorAll('a[href="#credentials"]').forEach(function (a) {
    a.addEventListener('click', function () { fold.open = true; });
  });

  // ---------- Policy viewer (view only) ----------
  var view = document.getElementById('view-dialog');
  if (view) {
    var pagesBox = document.getElementById('view-pages');
    var viewTitle = document.getElementById('view-title');
    function closeView() { if (view.close) view.close(); else view.removeAttribute('open'); }
    function addPage(name, src, n, total) {
      var c = document.createElement('canvas');
      c.width = 1275; c.height = 1650;   // Letter page at 150 dpi
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', name + ', page ' + n + ' of ' + total);
      pagesBox.appendChild(c);
      var img = new Image();
      img.onload = function () {
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
      };
      img.onerror = function () {
        var p = document.createElement('p');
        p.textContent = 'Page ' + n + ' could not be loaded. Please close the document and try again.';
        c.replaceWith(p);
      };
      img.src = src + '-' + n + '.webp?v=2';
    }
    document.querySelectorAll('.view-doc').forEach(function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-doc'), total = Number(b.getAttribute('data-pages'));
        viewTitle.textContent = name;
        pagesBox.innerHTML = '';
        for (var n = 1; n <= total; n++) addPage(name, b.getAttribute('data-src'), n, total);
        if (view.showModal) view.showModal(); else view.setAttribute('open', '');
        pagesBox.scrollTop = 0;
        pagesBox.focus();
      });
    });
    document.getElementById('view-close').addEventListener('click', closeView);
    document.getElementById('view-request').addEventListener('click', function () { closeView(); openDlg(viewTitle.textContent); });
    view.addEventListener('click', function (e) { if (e.target === view) closeView(); });
    view.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('keydown', function (e) {   // no save or print while a policy is open
      if (view.open && (e.ctrlKey || e.metaKey) && /^[sp]$/i.test(e.key)) e.preventDefault();
    });
  }

  // Thank-you page: wording for a document request
  if (new URLSearchParams(location.search).get('type') === 'doc') {
    var h = document.querySelector('.simple-page h1');
    if (h) h.textContent = 'Thank you, your document request has been sent';
    var p = document.querySelector('.simple-page #enq-ref + p') || document.querySelector('.simple-page p:not(.enq-ref)');
    if (p) p.textContent = 'Our team will email the document to you shortly. For anything urgent, call +91-80-41170810.';
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Customer logo / certificate image not uploaded yet: show a placeholder instead of a broken image
  function placeholder(img, showName) {
    var box = img.parentNode;
    box.classList.add('placeholder');
    if (showName) box.textContent = img.alt; else img.remove();
  }
  document.querySelectorAll('.customers img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) placeholder(img, true);
    else img.addEventListener('error', function () { placeholder(img, true); });
  });
  document.querySelectorAll('.cred-thumb img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) placeholder(img, false);
    else img.addEventListener('error', function () { placeholder(img, false); });
  });

  // ---------- Enquiry form ----------
  var form = document.querySelector('.enquiry-form');
  if (form) {
    var ts = document.getElementById('ts');
    if (ts) ts.value = Date.now();   // used by enquiry.php to catch instant bot submissions

    // Error sent back from enquiry.php
    var messages = {
      missing: 'Please fill in all the required fields.',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a valid phone number.',
      links: 'Please remove the web links from your message.',
      limit: 'You have sent several enquiries already. Please call us on +91-80-41170810.',
      filetype: 'Attachments must be PDF, Excel (.xlsx, .xls) or Word (.docx) files.',
      toomany: 'Please attach no more than 3 files.',
      toolarge: 'Attachments must be less than 5 MB in total.',
      upload: 'An attachment could not be uploaded. Please try again.',
      send: 'Sorry, your enquiry could not be sent. Please email support@snsindustries.co.in or call +91-80-41170810.'
    };
    var code = new URLSearchParams(location.search).get('error');
    var alertBox = document.getElementById('form-error');
    if (code && messages[code] && alertBox) {
      alertBox.textContent = messages[code];
      alertBox.hidden = false;
    }

    function showError(input, text) {
      var f = input.closest('.field');
      f.classList.add('invalid');
      var e = f.querySelector('.err');
      if (!e) { e = document.createElement('div'); e.className = 'err'; f.appendChild(e); }
      e.textContent = text;
    }
    function clearError(input) {
      var f = input.closest('.field');
      f.classList.remove('invalid');
      var e = f.querySelector('.err');
      if (e) e.remove();
    }

    form.querySelectorAll('input:not([type=file]), textarea').forEach(function (el) {
      el.addEventListener('input', function () { clearError(el); });
    });

    // ---------- Attachments ----------
    var MAX_FILES = 3, MAX_SIZE = 5 * 1024 * 1024, MAX_TOTAL = 5 * 1024 * 1024, OK_EXT = ['pdf', 'xlsx', 'xls', 'docx'];
    var fileInput = document.getElementById('attachments');
    var fileList = document.getElementById('file-list');
    var dropzone = form.querySelector('.dropzone');
    var attachField = document.getElementById('attach-field');
    var chosen = [];   // files the visitor has picked (kept so they can add or remove one at a time)

    function fmtSize(b) { return b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB'; }
    function extOf(n) { var i = n.lastIndexOf('.'); return i < 0 ? '' : n.slice(i + 1).toLowerCase(); }
    function attachError(text) {
      clearAttachError();
      var e = document.createElement('div'); e.className = 'err'; e.textContent = text;
      attachField.appendChild(e); attachField.classList.add('invalid');
    }
    function clearAttachError() {
      attachField.classList.remove('invalid');
      var e = attachField.querySelector('.err'); if (e) e.remove();
    }
    function syncInput() {
      // put the kept files back into the real <input> so they are sent with the form
      if (window.DataTransfer) {
        var dt = new DataTransfer();
        chosen.forEach(function (f) { dt.items.add(f); });
        fileInput.files = dt.files;
      }
    }
    function render() {
      fileList.innerHTML = '';
      chosen.forEach(function (f, i) {
        var li = document.createElement('li');
        var tag = document.createElement('span'); tag.className = 'ft ft-' + extOf(f.name); tag.textContent = extOf(f.name).toUpperCase();
        var nm = document.createElement('span'); nm.className = 'fn'; nm.textContent = f.name;
        var sz = document.createElement('span'); sz.className = 'fs'; sz.textContent = fmtSize(f.size);
        var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'fr';
        rm.setAttribute('aria-label', 'Remove ' + f.name); rm.textContent = '×';
        rm.addEventListener('click', function () { chosen.splice(i, 1); syncInput(); render(); clearAttachError(); });
        li.appendChild(tag); li.appendChild(nm); li.appendChild(sz); li.appendChild(rm);
        fileList.appendChild(li);
      });
    }
    function addFiles(list) {
      clearAttachError();
      var problems = [];
      Array.prototype.forEach.call(list, function (f) {
        if (OK_EXT.indexOf(extOf(f.name)) < 0) { problems.push(f.name + ': only PDF, Excel or Word (.docx) files are allowed.'); return; }
        var total = chosen.reduce(function (s, c) { return s + c.size; }, 0);
        if (total + f.size >= MAX_TOTAL) { problems.push(f.name + ': attachments must be less than 5 MB in total.'); return; }
        if (chosen.length >= MAX_FILES) { problems.push('Only 3 files can be attached.'); return; }
        if (chosen.some(function (c) { return c.name === f.name && c.size === f.size; })) return;
        chosen.push(f);
      });
      syncInput(); render();
      if (problems.length) attachError(problems.filter(function (p, i, a) { return a.indexOf(p) === i; }).join(' '));
    }

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        if (window.DataTransfer) addFiles(fileInput.files);
        else { chosen = Array.prototype.slice.call(fileInput.files); render(); }   // very old browsers
      });
      ['dragenter', 'dragover'].forEach(function (t) {
        dropzone.addEventListener(t, function (e) { e.preventDefault(); dropzone.classList.add('over'); });
      });
      ['dragleave', 'drop'].forEach(function (t) {
        dropzone.addEventListener(t, function (e) { e.preventDefault(); dropzone.classList.remove('over'); });
      });
      dropzone.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
    }

    form.addEventListener('submit', function (ev) {
      var first = null;
      form.querySelectorAll('[required]').forEach(function (el) {
        clearError(el);
        var v = el.value.trim();
        var msg = '';
        if (!v) msg = 'This field is required.';
        else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Please enter a valid email address.';
        else if (el.type === 'tel' && !/^[0-9+\-\s()]{7,20}$/.test(v)) msg = 'Please enter a valid phone number.';
        if (msg) { showError(el, msg); if (!first) first = el; }
      });
      if (first) { ev.preventDefault(); first.focus(); return; }
      // Put each chosen file into its own field: attachment1, attachment2, attachment3
      if (fileInput && window.DataTransfer) {
        ['att1', 'att2', 'att3'].forEach(function (id, i) {
          var slot = document.getElementById(id);
          if (!slot) return;
          var dt = new DataTransfer();
          if (chosen[i]) dt.items.add(chosen[i]);
          slot.files = dt.files;
          slot.disabled = !chosen[i];   // empty slots are not sent
        });
      } else if (fileInput) {
        fileInput.name = 'attachment';   // very old browsers: send the picker itself
      }
      var btn = form.querySelector('.btn-submit');
      btn.disabled = true;
      btn.textContent = 'Sending…';
    });
  }

  // If a photo file hasn't been uploaded yet, hide the broken image and keep the grey placeholder
  document.querySelectorAll('.photo img').forEach(function (img) {
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
  });
})();
