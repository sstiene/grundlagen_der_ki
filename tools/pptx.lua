-- Lua-Filter für den PowerPoint-Export (format: pptx)
--  * „📖 Mehr dazu“ (.vertiefung) -> Sprechernotizen
--  * interaktive Widgets / Animationen -> Hinweis mit Link auf genau diese Folie online
--  * YouTube-Videos (.yt-video) -> Link auf das Video
--  * reveal-spezifische Hüllen (.fragment, .fig-h…, …) werden entfernt, der Inhalt bleibt
local DE, ONLINE, aktuell = true, '', ''

local function hinweis()
  local url = ONLINE .. (aktuell ~= '' and ('#/' .. aktuell) or '')
  local t = DE and '🧪 Interaktives Element – bitte in den Online-Folien ausprobieren: '
                or '🧪 Interactive element – please try it in the online slides: '
  return pandoc.Para({ pandoc.Emph({ pandoc.Str(t) }), pandoc.Link(url, url) })
end

local inner = {
  Div = function(d)
    local c = d.classes
    if c:includes('vertiefung') then
      local head = pandoc.Para({ pandoc.Strong({ pandoc.Str(DE and '📖 Mehr dazu' or '📖 More') }) })
      return pandoc.Div(pandoc.List({ head }) .. d.content, pandoc.Attr('', { 'notes' }))
    end
    if c:includes('nn-widget') then return hinweis() end
    if c:includes('yt-video') then return d.content end   -- eingebettetes Video -> nur der Link
    if c:includes('quelle') then   -- Quellenzeile -> Sprechernotizen (sonst eigene Folie ohne Titel)
      return pandoc.Div(pandoc.List({ pandoc.Para({ pandoc.Strong({ pandoc.Str(DE and 'Quelle:' or 'Source:') }) }) }) .. d.content, pandoc.Attr('', { 'notes' }))
    end
    if c:includes('notes') or c:includes('columns') or c:includes('column') then return nil end
    for _, k in ipairs({ 'fragment', 'haken', 'nl-aufgabe', 'uk-inhalt', 'lernziele', 'zweispaltig', 'r-stack', 'callout' }) do
      if c:includes(k) then return d.content end
    end
    for _, k in ipairs(c) do if k:match('^fig%-h') then return d.content end end
    return nil
  end,
  Span = function(sp)
    if sp.classes:includes('nr') then return pandoc.Inlines(sp.content) .. { pandoc.Space() } end
  end,
  RawBlock = function(r) if r.format:match('html') then return {} end end,
  RawInline = function(r) if r.format:match('html') then return {} end end,
}

-- Bild-Blöcke (Abbildungen aus Code-Zellen, Figures, Bild-Absätze) erkennen
local function istBild(b)
  local bild, text = false, false
  pandoc.walk_block(pandoc.Div({ b }), {
    Image = function(i) bild = true end,
    Str = function(s) text = true end,
    Math = function(m) text = true end,
    Code = function(c) text = true end,
    CodeBlock = function(c) text = true end,
    Figure = function(f) bild = true end,
  })
  if b.t == 'Figure' or b.t == 'Table' then return true end
  -- Bildunterschriften zählen nicht als Text
  if bild then
    local ohne = pandoc.walk_block(pandoc.Div({ b }), { Image = function() return {} end, Figure = function(f) return pandoc.Plain({}) end })
    return pandoc.utils.stringify(ohne):match('^%s*$') ~= nil
  end
  return false
end
local function istNotiz(b) return b.t == 'Div' and b.classes:includes('notes') end

-- Pandoc setzt Bild + Text nur sauber auf eine Folie, wenn beides in Spalten steht; Text nach einem
-- Spaltenblock landet sonst auf einer neuen Folie ohne Titel. Daher pro Folie genau ein Spaltenblock.
local function spalte(bl) return pandoc.Div(bl, pandoc.Attr('', { 'column' })) end
local function ordneFolie(blocks)
  local text, bilder, notizen, cols = pandoc.List(), pandoc.List(), pandoc.List(), nil
  local vor, nach = pandoc.List(), pandoc.List()
  for _, b in ipairs(blocks) do
    if istNotiz(b) then notizen:insert(b)
    elseif b.t == 'Div' and b.classes:includes('columns') and not cols then cols = b
    elseif cols then nach:insert(b) else vor:insert(b) end
  end
  if cols then
    local sp = pandoc.List()
    for _, c in ipairs(cols.content) do
      if c.t == 'Div' and c.classes:includes('column') then sp:insert(c.content) end
    end
    if #sp == 0 then return blocks end
    while #sp > 2 do local last = sp:remove(); sp[#sp]:extend(last) end   -- PowerPoint-Layout hat 2 Spalten
    if #sp == 1 then sp:insert(pandoc.List()) end
    -- Text vor/nach dem Spaltenblock in die Spalte ohne Abbildung bzw. die erste Spalte
    local function hatBild(l) for _, x in ipairs(l) do if istBild(x) then return true end end return false end
    local k = (hatBild(sp[1]) and not hatBild(sp[2])) and 2 or 1
    sp[k] = vor .. sp[k] .. nach
    return pandoc.List({ pandoc.Div({ spalte(sp[1]), spalte(sp[2]) }, pandoc.Attr('', { 'columns' })) }) .. notizen
  end
  for _, b in ipairs(blocks) do
    if not istNotiz(b) then if istBild(b) then bilder:insert(b) else text:insert(b) end end
  end
  if #bilder == 0 or #text == 0 then return blocks end
  return pandoc.List({ pandoc.Div({ spalte(text), spalte(bilder) }, pandoc.Attr('', { 'columns' })) }) .. notizen
end

function Pandoc(doc)
  local m = doc.meta
  if m.lang then DE = pandoc.utils.stringify(m.lang):sub(1, 2) == 'de' end
  if m['online-url'] then ONLINE = pandoc.utils.stringify(m['online-url']) end
  local out = pandoc.List()
  for _, b in ipairs(doc.blocks) do
    if b.t == 'Header' and b.level <= 2 then
      aktuell = b.identifier
      local bg = b.attributes['background-iframe']
      if bg then
        if #b.content == 0 then
          b.content = pandoc.Inlines(pandoc.Str(b.attributes['data-menu-title'] or b.attributes['menu-title'] or (DE and 'Animation' or 'Animation')))
        end
        out:insert(b); out:insert(hinweis())
      else
        out:insert(b)
      end
    else
      local r = pandoc.walk_block(b, inner)
      -- walk_block wendet Div-Filter nicht auf b selbst an
      if r.t == 'Div' then
        local x = inner.Div(r)
        if x == nil then out:insert(r)
        elseif x.t then out:insert(x) else out:extend(x) end
      elseif r.t == 'RawBlock' and r.format:match('html') then
      else out:insert(r) end
    end
  end
  -- pro Folie (ab Überschrift Ebene 1/2) Text vor Bilder stellen
  local fertig, folie = pandoc.List(), pandoc.List()
  local function flush() fertig:extend(ordneFolie(folie)); folie = pandoc.List() end
  for _, b in ipairs(out) do
    if b.t == 'Header' and b.level <= 2 then flush(); fertig:insert(b) else folie:insert(b) end
  end
  flush()
  doc.blocks = fertig
  return doc
end
