"use strict";

(() => {
  const form = document.querySelector("[data-order-form]");
  if (!form) return;

  const priceCents = 2800;
  const storageKey = "forme-demo-orders-v1";
  const sizes = ["S", "M", "L", "XL"];
  const quantityInput = form.elements.quantity;
  const total = form.querySelector("[data-total]");
  const error = form.querySelector("[data-error]");
  const status = form.querySelector("[data-status]");
  const historyList = document.querySelector("[data-history]");
  const clearButton = document.querySelector("[data-clear-history]");

  const money = (cents) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);

  const readOrders = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(value)
        ? value.filter(
            (order) =>
              order &&
              typeof order.reference === "string" &&
              Number.isInteger(order.totalCents),
          )
        : [];
    } catch {
      return [];
    }
  };

  const renderHistory = () => {
    const orders = readOrders();
    historyList.replaceChildren();
    if (orders.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-history";
      empty.textContent = "No demo orders saved in this browser yet.";
      historyList.append(empty);
    }
    orders.forEach((order) => {
      const item = document.createElement("li");
      item.className = "history-order";
      const ref = document.createElement("strong");
      ref.textContent = order.reference;
      const details = document.createElement("span");
      details.textContent = `Size ${order.size} · Quantity ${order.quantity} · Total ${money(order.totalCents)}`;
      item.append(ref, details);
      historyList.append(item);
    });
    clearButton.disabled = orders.length === 0;
  };

  const updateTotal = () => {
    const quantity = Number(quantityInput.value);
    total.textContent = money(
      Number.isInteger(quantity) && quantity > 0 && quantity <= 10
        ? quantity * priceCents
        : 0,
    );
  };

  quantityInput.addEventListener("input", updateTotal);
  renderHistory();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const selected = form.querySelector('input[name="size"]:checked')?.value;
    const quantity = Number(quantityInput.value);
    const email = form.elements.demoEmail.value.trim();
    const name = form.elements.demoName.value.trim();
    const validEmail = /^[^\s@]+@example\.test$/i.test(email);

    if (
      !sizes.includes(selected) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10 ||
      !name ||
      !validEmail
    ) {
      error.hidden = false;
      error.textContent = !sizes.includes(selected)
        ? "Choose a size before placing the demo order."
        : !Number.isInteger(quantity) || quantity < 1 || quantity > 10
          ? "Enter a whole-number quantity from 1 to 10."
          : "Enter the fake name and example.test email shown in the instructions.";
      status.textContent =
        "No order was saved. Check the highlighted information and try again.";
      return;
    }

    error.hidden = true;
    const order = {
      reference: `FORME-${Date.now().toString(36).toUpperCase()}`,
      size: selected,
      quantity,
      totalCents: quantity * priceCents,
      createdAt: new Date().toISOString(),
    };
    const orders = readOrders();
    orders.unshift(order);
    localStorage.setItem(storageKey, JSON.stringify(orders.slice(0, 10)));
    renderHistory();
    status.textContent = `Demo order saved. Reference ${order.reference}; total ${money(order.totalCents)}. Reload to find it in order history.`;
    document
      .querySelector("#order-history")
      .scrollIntoView({ behavior: "smooth", block: "start" });
  });

  clearButton.addEventListener("click", () => {
    localStorage.removeItem(storageKey);
    renderHistory();
    status.textContent = "Demo order history was cleared from this browser.";
  });
})();
