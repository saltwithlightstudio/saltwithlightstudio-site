(() => {
  const teaMenu = document.querySelector("#tea-menu");
  const openTeaMenu = document.querySelector("[data-open-tea-menu]");
  if (typeof teaMenu?.showModal === "function" && openTeaMenu) {
    openTeaMenu.addEventListener("click", () => {
      teaMenu.showModal();
      teaMenu.querySelector(".tea-menu-items").scrollTop = 0;
    });
    teaMenu.querySelector(".anniversary-program__close").addEventListener("click", () => teaMenu.close());
    teaMenu.addEventListener("click", (event) => {
      if (event.target === teaMenu) teaMenu.close();
    });
    openTeaMenu.hidden = false;
  }

  const status = document.querySelector("#orders-status");
  const googleFormUrl = /^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform$/;
  const isOfficial = location.protocol === "https:" &&
    ["saltwithlightstudio.com", "www.saltwithlightstudio.com"].includes(location.hostname);
  const isLocal = ["127.0.0.1", "localhost"].includes(location.hostname);
  if (!isOfficial && !isLocal) {
    status.textContent = "請從鹽與光正式網站進入購票頁。";
    return;
  }

  const form = document.querySelector("#badge-ticket-picker");
  const quantity = document.querySelector("#ticket-quantity");
  const choices = document.querySelector("#ticket-badge-choices");
  const button = document.querySelector("#google-forms-link");
  const total = document.querySelector("#ticket-offer-total");
  const badges = [...document.querySelectorAll("[data-badge]")].map(card => [
    card.dataset.badge, card.querySelector("figcaption").textContent.trim().replace(/\s+/g, " "),
  ]);
  const selected = [];
  let promoForm = isOfficial ? {
    url: "https://docs.google.com/forms/d/e/1FAIpQLSfoPM7SEIDCLqptm98hvbQjg0HtoLkIqJKIgiz0u68e1-ZCiQ/viewform",
    quantityEntry: "1514922466",
    firstBadgeEntry: "1895846778",
    extraBadgesEntry: "589475951",
  } : null;

  function updateButton() {
    button.disabled = !promoForm || !quantity.validity.valid ||
      [...choices.querySelectorAll("select")].some(input => !input.value);
  }

  function updateTickets() {
    const count = quantity.validity.valid ? quantity.valueAsNumber : 0;
    choices.replaceChildren();
    for (let i = 0; i < count; i += 1) {
      const label = document.createElement("label");
      label.textContent = `第 ${i + 1} 張票`;
      const select = document.createElement("select");
      select.required = true;
      select.add(new Option("請選擇徽章", ""));
      for (const [code, name] of badges) select.add(new Option(name, code));
      select.value = selected[i] || "";
      select.addEventListener("change", () => {
        selected[i] = select.value;
        updateButton();
      });
      label.append(select);
      choices.append(label);
    }
    total.textContent = count ? `NT$${(599 * count).toLocaleString("zh-TW")}` : "—";
    updateButton();
  }

  quantity.addEventListener("input", updateTickets);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!promoForm || !form.reportValidity()) return;
    const url = new URL(promoForm.url);
    url.searchParams.set("usp", "pp_url");
    url.searchParams.set(`entry.${promoForm.quantityEntry}`, String(quantity.valueAsNumber));
    const firstBadgeLabel = badges.find(([code]) => code === selected[0])?.[1];
    if (!firstBadgeLabel) return;
    url.searchParams.set(`entry.${promoForm.firstBadgeEntry}`, firstBadgeLabel);
    if (quantity.valueAsNumber > 1) {
      url.searchParams.set(`entry.${promoForm.extraBadgesEntry}`, selected.slice(1, quantity.valueAsNumber).join(", "));
    }
    window.open(url.href, "_blank", "noopener,noreferrer");
  });
  document.querySelector("#google-forms-bridge").hidden = false;
  updateTickets();

  async function loadPreviewForm() {
    try {
      const response = await fetch("/api/anniversary-orders", { cache: "no-store", signal: AbortSignal.timeout(5000) });
      const config = await response.json();
      if (!response.ok || config.previewStorage !== "promo-google-form" || !googleFormUrl.test(config.googleFormUrl) ||
          ![config.quantityEntry, config.firstBadgeEntry, config.extraBadgesEntry].every(s => typeof s === "string" && /^\d+$/.test(s))) {
        throw new Error("Preview form not configured");
      }
      promoForm = {
        url: config.googleFormUrl,
        quantityEntry: config.quantityEntry,
        firstBadgeEntry: config.firstBadgeEntry,
        extraBadgesEntry: config.extraBadgesEntry,
      };
      updateButton();
      status.hidden = true;
    } catch {
      status.textContent = "本機預覽可試選徽章。Google 優惠表單尚未開放，請勿匯款。";
    }
  }
  if (isOfficial) {
    document.querySelector("#official-purchase").hidden = false;
    document.querySelector("#official-ticket-note").hidden = false;
    status.hidden = true;
  } else {
    document.querySelector("#test-ticket-note").hidden = false;
    loadPreviewForm();
  }
})();
