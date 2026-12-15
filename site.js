"use strict";

const header = document.querySelector(".site-header");
const menuButton = header.querySelector(".menu-toggle");
function showMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.querySelector("span").textContent = open ? "閉じる" : "メニュー";
}
menuButton.addEventListener("click", () => showMenu(menuButton.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    showMenu(false);
    menuButton.focus();
  }
});
for (const type of ["click", "focusin"]) {
  document.addEventListener(type, event => {
    if (!header.contains(event.target)) showMenu(false);
  });
}
window.matchMedia("(max-width: 850px)").addEventListener("change", () => showMenu(false));
menuButton.hidden = false;

const controls = document.querySelector(".gallery-controls");
if (controls) {
  const photos = [...document.querySelectorAll("#gallery img")];
  let current = 0;
  const showPhoto = step => {
    current = (current + step + photos.length) % photos.length;
    photos.forEach((photo, i) => { photo.hidden = i !== current; });
    controls.dataset.slide = current + 1;
    controls.querySelector(".gallery-count").textContent = String(current + 1).padStart(2, "0");
    controls.querySelector('[role="status"]').textContent =
      "全" + photos.length + "枚のうち" + (current + 1) + "枚目。" + photos[current].alt;
  };
  controls.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => showPhoto(i === 0 ? -1 : 1));
  });
  controls.hidden = false;
}

const chooser = document.querySelector(".blend-tabs");
if (chooser) {
  // Without script, ordinary fragment links lead to three visible profiles.
  const tabs = [...chooser.querySelectorAll("a")];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const choose = index => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  };
  const chooseByHash = () => choose(Math.max(0, tabs.findIndex(tab => tab.hash === location.hash)));
  chooser.setAttribute("role", "tablist");
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.tabIndex = 0;
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      choose(index);
      history.replaceState(null, "", tab.hash);
    });
    tab.addEventListener("keydown", event => {
      const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
        " ": index
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });
  });
  chooseByHash();
  window.addEventListener("hashchange", chooseByHash);
}

const form = document.querySelector("#inquiry");
if (form) {
  // No field names, backend or storage. The page's CSP also blocks form submissions.
  const fields = ["topic", "person", "email", "message"].map(id => document.getElementById(id));
  const [topic, person, email, message] = fields;
  const preview = document.getElementById("preview");
  const fill = document.getElementById("fill-example");
  const status = document.getElementById("form-status");
  const updateMessage = () => {
    document.getElementById("length").textContent = message.value.length;
    message.setCustomValidity(message.value && !message.value.trim() ? "内容を入力してください。" : "");
  };
  function showPreview(open) {
    for (const field of fields) {
      document.getElementById("show-" + field.id).textContent = open ? field.value.trim() : "";
    }
    form.hidden = fill.hidden = open;
    preview.hidden = !open;
    if (open) document.getElementById("preview-title").focus();
    else topic.focus();
  }
  message.addEventListener("input", updateMessage);
  fill.addEventListener("click", () => {
    topic.selectedIndex = 2;
    person.value = "珈琲 花子";
    email.value = "demo@example.com";
    message.value = "朝露をペーパードリップで淹れています。もう少し甘みを感じたいときは、どのように淹れるとよいでしょうか。";
    updateMessage();
    status.textContent = "サンプルを入力しました。";
    topic.focus();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    updateMessage();
    if (form.reportValidity()) showPreview(true);
  });
  document.getElementById("edit").addEventListener("click", () => showPreview(false));
  document.getElementById("clear").addEventListener("click", () => {
    form.reset();
    updateMessage();
    showPreview(false);
    status.textContent = "入力内容を消去しました。";
  });
  form.querySelector("fieldset").disabled = false;
  fill.hidden = false;
  updateMessage();
}
