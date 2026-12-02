(function () {
  "use strict";
  const formatPrice = (value) => new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0);
  const calculateDiscount = (price, percent) => Math.round(Math.max(0, price) * Math.min(100, Math.max(0, percent)) / 100);
  const productStatus = (product) => product.available !== false && product.price > 0 ? "В наличии" : "Нет в наличии";
  const shortDescription = (product, limit = 110) => product.short.length > limit ? product.short.slice(0, limit - 1).trimEnd() + "…" : product.short;
  const normalize = (text) => String(text).toLocaleLowerCase("ru-RU").replace(/ё/g, "е").replace(/[^a-zа-я0-9]+/g, " ").trim();
  const readStorage = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const writeStorage = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  window.PastryUtils = { formatPrice, calculateDiscount, productStatus, shortDescription, normalize, readStorage, writeStorage };
  // ПР15: строка, число, boolean, объект; арифметика, сравнение, логические операторы.
  const product = { name: "Торт ягодный", price: 3400, available: true, short: "Ванильные коржи, ягодное конфи и сливочный крем." };
  const discount = calculateDiscount(product.price, 10);
  console.info("ПР15 · товар", { name: product.name, price: formatPrice(product.price), discount: formatPrice(discount), total: formatPrice(product.price - discount), status: productStatus(product), description: shortDescription(product), canOrder: product.available && product.price > 0 });
})();
