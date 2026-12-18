/* Vendor qualification test form.
 * Fictional form. No network requests are made: Submit builds a summary in the page only. */
(function () {
  'use strict';

  var form = document.getElementById('vq-form');
  var formArea = document.getElementById('form-area');
  var summary = document.getElementById('summary');
  var summaryBody = document.getElementById('summary-body');
  var summaryNote = document.getElementById('summary-note');

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  function text(el) {
    return el.textContent.replace(/\s+/g, ' ').trim();
  }

  /* ---- "If yes, describe" follow-ups ---- */

  function updateFollowups() {
    each(form.querySelectorAll('.followup'), function (box) {
      var control = form.elements[box.getAttribute('data-depends-on')];
      var show = !!control && control.value === box.getAttribute('data-depends-value');
      box.hidden = !show;
      each(box.querySelectorAll('input, select, textarea'), function (c) {
        c.disabled = !show;
        if (c.hasAttribute('data-req')) {
          c.required = show;
        }
      });
    });
  }

  /* ---- Checkbox groups that need at least one choice ---- */

  function updateRequiredGroups() {
    each(form.querySelectorAll('fieldset[data-required-group]'), function (group) {
      var boxes = group.querySelectorAll('input[type="checkbox"]');
      var any = Array.prototype.some.call(boxes, function (b) {
        return b.checked;
      });
      boxes[0].setCustomValidity(any ? '' : 'Select at least one option.');
    });
  }

  /* ---- Repeatable table rows ---- */

  var tables = {};

  function renumber(key) {
    var rows = tables[key].table.tBodies[0].rows;
    each(rows, function (row, i) {
      row.querySelector('.rownum').textContent = String(i + 1);
      row.querySelector('[data-remove-row]').disabled = rows.length === 1;
    });
  }

  function addRow(key) {
    var t = tables[key];
    var html = t.template.innerHTML.replace(/\{i\}/g, String(t.next));
    t.next += 1;
    var body = t.table.tBodies[0];
    body.insertAdjacentHTML('beforeend', html);
    renumber(key);
    return body.rows[body.rows.length - 1];
  }

  function resetTable(key) {
    var t = tables[key];
    t.table.tBodies[0].innerHTML = '';
    t.next = 0;
    var initial = parseInt(t.table.getAttribute('data-initial') || '1', 10);
    for (var i = 0; i < initial; i++) {
      addRow(key);
    }
  }

  each(form.querySelectorAll('table.repeatable'), function (table) {
    var key = table.getAttribute('data-key');
    tables[key] = { table: table, template: document.getElementById('tpl-' + key), next: 0 };
    resetTable(key);
  });

  form.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add-row]');
    if (add) {
      var row = addRow(add.getAttribute('data-add-row'));
      var first = row.querySelector('input, select');
      if (first) {
        first.focus();
      }
      return;
    }
    var remove = e.target.closest('[data-remove-row]');
    if (remove && !remove.disabled) {
      var tr = remove.closest('tr');
      var key = tr.closest('table').getAttribute('data-key');
      tr.parentNode.removeChild(tr);
      renumber(key);
    }
  });

  form.addEventListener('change', function () {
    updateFollowups();
    updateRequiredGroups();
  });

  form.addEventListener('reset', function () {
    Object.keys(tables).forEach(resetTable);
    setTimeout(function () {
      updateFollowups();
      updateRequiredGroups();
    }, 0);
  });

  /* ---- Summary ---- */

  function labelText(el) {
    var copy = el.cloneNode(true);
    each(copy.querySelectorAll('.req, .sr-only'), function (n) {
      n.parentNode.removeChild(n);
    });
    return text(copy);
  }

  function controlValue(c) {
    if (c.type === 'file') {
      return Array.prototype.map.call(c.files, function (f) { return f.name; }).join(', ');
    }
    if (c.tagName === 'SELECT') {
      return Array.prototype.filter.call(c.options, function (o) { return o.selected && o.value !== ''; })
        .map(function (o) { return text(o); }).join(', ');
    }
    if (c.type === 'checkbox') {
      return c.checked ? 'Yes' : '';
    }
    return c.value.trim();
  }

  function groupValue(group) {
    var chosen = [];
    each(group.querySelectorAll('input:checked'), function (c) {
      chosen.push(c.labels && c.labels[0] ? labelText(c.labels[0]) : c.value);
    });
    return chosen.join(', ');
  }

  function el(tag, cls, content) {
    var node = document.createElement(tag);
    if (cls) { node.className = cls; }
    if (content !== undefined) { node.textContent = content; }
    return node;
  }

  function tableSummary(table) {
    var headers = table.tHead.rows[0].cells;
    var rows = [];
    var columns = null;
    each(table.tBodies[0].rows, function (row) {
      var cells = [];
      var any = false;
      each(row.cells, function (td) {
        var c = td.querySelector('input, select, textarea');
        if (!c) { return; }
        var v = controlValue(c);
        if (v !== '') { any = true; }
        cells.push({ header: labelText(headers[td.cellIndex]), value: v });
      });
      if (!columns) { columns = cells.map(function (c) { return c.header; }); }
      if (any) { rows.push(cells); }
    });
    return { columns: columns || [], rows: rows };
  }

  function buildSummary() {
    summaryBody.innerHTML = '';
    var total = 0;
    var answered = 0;

    each(form.querySelectorAll('fieldset.section'), function (section) {
      var heading = el('h3', null, text(section.querySelector(':scope > legend')));
      var list = el('dl', 'answers');

      each(section.querySelectorAll('.field, fieldset.group, table.repeatable'), function (item) {
        if (item.closest('[hidden]')) { return; }
        var term = el('dt');
        var desc = el('dd');
        var value;

        if (item.matches('table.repeatable')) {
          term.textContent = labelText(item.querySelector('caption'));
          var t = tableSummary(item);
          if (t.rows.length === 0) {
            value = '';
          } else {
            value = 'rows';
            var tbl = el('table');
            var headRow = el('tr');
            t.columns.forEach(function (name) {
              headRow.appendChild(el('th', null, name));
            });
            tbl.appendChild(el('thead')).appendChild(headRow);
            var body = el('tbody');
            t.rows.forEach(function (cells) {
              var tr = el('tr');
              cells.forEach(function (c) { tr.appendChild(el('td', null, c.value)); });
              body.appendChild(tr);
            });
            tbl.appendChild(body);
            desc.appendChild(tbl);
          }
          total += 1;
          if (value) { answered += 1; } else { desc.appendChild(el('span', 'unanswered', 'No rows entered')); }
        } else {
          var labelEl;
          if (item.matches('fieldset.group')) {
            labelEl = item.querySelector(':scope > legend');
            value = groupValue(item);
          } else {
            labelEl = item.querySelector('label');
            var c = item.querySelector('input, select, textarea');
            value = controlValue(c);
            if (c.type === 'checkbox' && !c.checked) { value = ''; }
          }
          var prefix = '';
          var sub = item.closest('fieldset.subsection');
          if (sub) { prefix = labelText(sub.querySelector(':scope > legend')) + ': '; }
          term.textContent = prefix + labelText(labelEl);
          total += 1;
          if (value !== '') {
            answered += 1;
            desc.textContent = value;
          } else {
            desc.appendChild(el('span', 'unanswered', 'Not answered'));
          }
        }
        list.appendChild(term);
        list.appendChild(desc);
      });

      summaryBody.appendChild(heading);
      summaryBody.appendChild(list);
    });

    summaryNote.textContent = answered + ' of ' + total + ' questions answered. File uploads are listed by file name only. ' +
      'This summary exists only in this browser tab; nothing was sent anywhere.';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    buildSummary();
    formArea.hidden = true;
    summary.hidden = false;
    window.scrollTo(0, 0);
    document.getElementById('summary-title').focus();
  });

  document.getElementById('back-btn').addEventListener('click', function () {
    summary.hidden = true;
    formArea.hidden = false;
    window.scrollTo(0, 0);
  });

  document.getElementById('print-btn').addEventListener('click', function () {
    window.print();
  });

  updateFollowups();
  updateRequiredGroups();
})();
