const orders = [
  { id: "keychain", name: "Personalized keychain", grams: 20, days: 1, payout: 80 },
  { id: "dragon", name: "Flexible dragon", grams: 40, days: 2, payout: 180 },
  { id: "lithophane", name: "Mini lithophane", grams: 65, days: 3, payout: 320 },
];

const printer = document.querySelector("#printer");
const printerStatus = document.querySelector("#printer-status");
const initializeButton = document.querySelector("#initialize");
const endDayButton = document.querySelector("#end-day");
const collectButton = document.querySelector("#collect-payment");
const buyFilamentButton = document.querySelector("#buy-filament");
const searchInput = document.querySelector("#order-search");
const orderBoard = document.querySelector("#order-board");
const noOrders = document.querySelector("#no-orders");
const dayDisplay = document.querySelector("#shop-day");
const balanceDisplay = document.querySelector("#balance");
const filamentDisplay = document.querySelector("#filament");

let day = 1;
let balance = 500;
let filament = 100;
let initialized = false;
let currentJob = null;
const orderCards = [];

function updateControls() {
  dayDisplay.textContent = day;
  balanceDisplay.textContent = balance;
  filamentDisplay.textContent = filament;

  initializeButton.disabled = initialized;
  collectButton.disabled = currentJob === null || currentJob.daysLeft > 0;
  buyFilamentButton.disabled = balance < 120;

  for (const { order, card, printButton } of orderCards) {
    const canPrint = initialized && currentJob === null && filament >= order.grams;
    printButton.disabled = !canPrint;
    card.draggable = canPrint;
  }
}

function startOrder(order) {
  if (!initialized || currentJob !== null || filament < order.grams) {
    return;
  }

  filament -= order.grams;
  currentJob = { order, daysLeft: order.days };
  printerStatus.textContent = `Printing ${order.name}. Finish the day to advance the job.`;
  updateControls();
}

for (const order of orders) {
  const card = document.createElement("article");
  card.className = "order-card";

  const name = document.createElement("h3");
  name.textContent = order.name;

  const details = document.createElement("p");
  const duration = order.days === 1 ? "1 day" : `${order.days} days`;
  details.textContent = `${order.grams} g · ${duration} · Pays ₹${order.payout}`;

  const printButton = document.createElement("button");
  printButton.type = "button";
  printButton.textContent = "Print";
  printButton.setAttribute("aria-label", `Print ${order.name}`);
  printButton.addEventListener("click", () => startOrder(order));

  card.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData("application/x-print-shop-order", order.id);
    event.dataTransfer.effectAllowed = "move";
  });

  card.addEventListener("dragend", () => {
    printer.classList.remove("drop-ready");
  });

  card.append(name, details, printButton);
  orderBoard.append(card);
  orderCards.push({ order, card, printButton });
}

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  for (const { order, card } of orderCards) {
    const matches = order.name.toLowerCase().includes(query);
    card.hidden = !matches;

    if (matches) {
      visibleCount += 1;
    }
  }

  noOrders.hidden = visibleCount > 0;
});

printer.addEventListener("dragover", (event) => {
  if (!event.dataTransfer.types.includes("application/x-print-shop-order")) {
    return;
  }

  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  printer.classList.add("drop-ready");
});

printer.addEventListener("dragleave", (event) => {
  if (!printer.contains(event.relatedTarget)) {
    printer.classList.remove("drop-ready");
  }
});

printer.addEventListener("drop", (event) => {
  event.preventDefault();
  printer.classList.remove("drop-ready");

  const orderId = event.dataTransfer.getData("application/x-print-shop-order");
  const order = orders.find((item) => item.id === orderId);

  if (order) {
    startOrder(order);
  }
});

initializeButton.addEventListener("click", () => {
  initialized = true;
  printerStatus.textContent = "Ready to print. Pick an order from the board.";
  updateControls();
});

endDayButton.addEventListener("click", () => {
  day += 1;

  if (currentJob !== null && currentJob.daysLeft > 0) {
    currentJob.daysLeft -= 1;

    if (currentJob.daysLeft === 0) {
      printerStatus.textContent = `${currentJob.order.name} is ready for pickup.`;
    } else {
      printerStatus.textContent = `${currentJob.order.name} has ${currentJob.daysLeft} day(s) left.`;
    }
  }

  updateControls();
});

collectButton.addEventListener("click", () => {
  if (currentJob === null || currentJob.daysLeft > 0) {
    return;
  }

  const payout = currentJob.order.payout;
  balance += payout;
  currentJob = null;
  printerStatus.textContent = `Collected ₹${payout}. Ready for the next order.`;
  updateControls();
});

buyFilamentButton.addEventListener("click", () => {
  if (balance < 120) {
    return;
  }

  balance -= 120;
  filament += 100;
  updateControls();
});

updateControls();

