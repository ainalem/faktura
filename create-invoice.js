#!/usr/bin/env node

const mustache = require("mustache"),
  fs = require("fs"),
  // mandatory options
  config = process.argv[2],
  month = process.argv[3],
  hours = process.argv[4],
  // optional options
  index = `0${process.argv[5] ?? 1}`;

if (!config) {
  console.error("Error: No config file");
  process.exit();
}

if (!month) {
  console.error("Error: No invoice month");
  process.exit();
}

if (!hours) {
  console.error("Error: Hours not specified");
  process.exit();
}

fs.readFile(config, "utf8", (err, data) => {
  if (err) {
    return console.log(err);
  }

  const view = JSON.parse(data),
    deliveryMonth = new Date(month);
  let invoiceMonth = new Date(deliveryMonth),
    dueMonth = new Date(deliveryMonth);
  invoiceMonth.setMonth(invoiceMonth.getMonth() + 1);
  dueMonth.setMonth(dueMonth.getMonth() + 1);
  dueMonth.setDate(invoiceMonth.getDate() + 30);

  view.invoiceDate = invoiceMonth.toLocaleString("sv").substring(0, 10);
  view.invoiceNumber = view.invoiceDate.replace(/-/g, "") + index;
  view.deliveryMonth = deliveryMonth.toISOString().substring(0, 7);
  view.dueMonth = dueMonth.toISOString().substring(0, 10);

  const h = parseFloat(hours, 10);
  const price = parseInt(view.price, 10);
  view.hours = hours;
  const subtotal = h * price,
    vat = subtotal / 4,
    total = subtotal + vat;
  view.subtotal = subtotal.toFixed(2);
  view.vat = vat.toFixed(2);
  view.total = total.toFixed(2);

  fs.readFile("template.html", "utf8", (err, data) => {
    if (err) {
      return console.log(err);
    }

    var rendered = mustache.render(data, view);
    console.log(rendered);
  });
});
