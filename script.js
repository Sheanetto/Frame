// Video player and chapter list. Chapter data lives in chapters.js.
(() => {
  const $ = id => document.getElementById(id);
  const video = $("video");
  const list = $("list");
  const track = $("track");

  const toSeconds = time =>
    time.split(":").reduce((total, part) => total * 60 + Number(part), 0);

  const toClock = seconds => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor(seconds / 60) % 60;
    const s = Math.floor(seconds) % 60;
    return (h ? [h, m, s] : [m, s])
      .map(n => String(n).padStart(2, "0"))
      .join(":");
  };

  // One flat list of chapters, each remembering its tab and parent chapter.
  const chapters = [];

  CHAPTER_GROUPS.forEach((group, groupIndex) => {
    let parent = null;

    group.chapters.forEach(item => {
      const chapter = {
        ...item,
        start: toSeconds(item.time),
        group: groupIndex,
        parent: item.sub ? parent : null,
        children: []
      };

      if (chapter.parent) chapter.parent.children.push(chapter);
      else parent = chapter;

      chapters.push(chapter);
    });
  });

  let current = null;

  // ---------- Building the page ----------

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(className, onClick) {
    const node = element("button", className);
    node.type = "button";
    node.onclick = onClick;
    return node;
  }

  function createItem(chapter) {
    const item = element("li");
    const row = element("div", "chapter-row");
    const link = button("chapter-link", () => {
      setOpen(chapter, true);
      seek(chapter);
    });

    link.append(
      element("span", "time", chapter.time),
      element("span", "", chapter.name)
    );
    row.append(link);
    item.append(row);

    chapter.item = item;
    chapter.row = row;

    if (chapter.children.length) {
      // The arrow only opens or closes; it does not move the video.
      chapter.toggle = button("toggle", () =>
        setOpen(chapter, !item.classList.contains("open"))
      );
      chapter.toggle.setAttribute("aria-label", `Subchapters of ${chapter.name}`);
      chapter.toggle.setAttribute("aria-expanded", "false");
      row.append(chapter.toggle);

      const wrap = element("div", "sub-wrap");
      const subList = element("ul", "sub-list");
      subList.append(...chapter.children.map(createItem));
      wrap.append(subList);
      item.append(wrap);
    }

    return item;
  }

  // Each tab's list is built once and then only shown or hidden,
  // so open sections stay open and the animation is never interrupted.
  const groupLists = CHAPTER_GROUPS.map((group, i) => {
    const groupList = element("ul", "chapter-group");
    groupList.append(
      ...chapters.filter(c => c.group === i && !c.parent).map(createItem)
    );
    const wrapper = element("li");
    wrapper.append(groupList);
    list.append(wrapper);
    return wrapper;
  });

  const tabs = CHAPTER_GROUPS.map((group, i) => {
    const tab = button("", () => showGroup(i));
    tab.textContent = group.title;
    $("tabs").append(tab);
    return tab;
  });

  function showGroup(index) {
    groupLists.forEach((groupList, i) => (groupList.hidden = i !== index));
    tabs.forEach((tab, i) => {
      tab.classList.toggle("active", i === index);
      tab.setAttribute("aria-pressed", i === index);
    });
    $("count").textContent = `${CHAPTER_GROUPS[index].chapters.length} lessons`;
  }

  // Only one main chapter is open at a time.
  function setOpen(chapter, open) {
    if (!chapter.toggle) return;

    chapters
      .filter(c => c.toggle)
      .forEach(c => {
        const isOpen = c === chapter && open;
        c.item.classList.toggle("open", isOpen);
        c.toggle.setAttribute("aria-expanded", isOpen);
      });
  }

  // ---------- Following the video ----------

  function setCurrent(chapter) {
    if (chapter === current) return;
    current = chapter;

    chapters.forEach(c => {
      const active = c === chapter;
      c.row.classList.toggle("active", active);
      c.row.firstChild.toggleAttribute("aria-current", active);
      c.mark?.classList.toggle("active", active);
    });

    showGroup(chapter.group);
    setOpen(chapter.parent || chapter, true);
    showStatus();
  }

  function showStatus() {
    if (video.ended) $("status").textContent = "Video completed";
    else if (current) {
      const state = video.paused ? "Selected" : "Now playing";
      $("status").textContent = `${state}: ${current.name}`;
    }
  }

  function seek(chapter) {
    if (!video.readyState) return; // no video loaded yet
    video.currentTime = chapter.start;
    setCurrent(chapter);
    video.play().catch(() => {});
  }

  function buildTrack() {
    track.textContent = "";

    chapters.forEach((chapter, i) => {
      const end = chapters[i + 1]?.start ?? video.duration;
      const length = Math.max(0, Math.min(end, video.duration) - chapter.start);

      const mark = button("", () => seek(chapter));
      mark.style.flex = `${length} 1 0`;
      mark.title = `${chapter.name} (${chapter.time})`;
      mark.setAttribute("aria-label", `Jump to ${mark.title}`);
      mark.classList.toggle("active", chapter === current);

      chapter.mark = mark;
      track.append(mark);
    });
  }

  video.onloadedmetadata = () => {
    $("picker").hidden = true;
    video.playbackRate = Number($("speed").value);
    buildTrack();
  };

  video.ontimeupdate = () => {
    // The last chapter that has already started (0.1s tolerance for seeking).
    const chapter = chapters.filter(c => video.currentTime + 0.1 >= c.start).pop();
    if (chapter) setCurrent(chapter);
  };

  video.onplay = video.onpause = video.onended = showStatus;
  video.onerror = () => ($("picker").hidden = false);

  // ---------- Controls ----------

  $("speed").onchange = event => {
    video.playbackRate = Number(event.target.value);
  };

  $("stamp").onclick = () => {
    $("now").textContent = toClock(video.currentTime);
  };

  $("file").onchange = event => {
    const file = event.target.files[0];
    if (file) video.src = URL.createObjectURL(file);
  };

  // Space always means play / pause. Enter still presses buttons.
  document.addEventListener("keydown", event => {
    if (event.code !== "Space" || event.repeat) return;
    if (event.target.matches("input:not([type=file]), textarea")) return;

    event.preventDefault();
    event.stopPropagation();

    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }, true);

  // ---------- Start ----------

  $("title").textContent = TITLE;
  showGroup(0);
  video.src = VIDEO;
})();
