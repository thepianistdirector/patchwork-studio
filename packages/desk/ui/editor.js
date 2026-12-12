let version = 0;
function reset() {
  el("save").disabled = true;
  el("saved").hidden = true;
  el("list").replaceChildren();
  el("error").textContent = "";
  return ++version;
}

function input(op) {
  return { op, csv: el("csv").value, id: el("number").selectedIndex, name: el("name").selectedIndex };
}

async function preview() {
  const current = reset();
  try {
    const rows = await request(input("preview"));
    if (version !== current) return;
    for (const row of rows) {
      const li = document.createElement("li");
      li.textContent = row.id + " · " + row.name;
      el("list").append(li);
    }
    el("save").disabled = false;
  } catch (e) {
    if (version === current) el("error").textContent = e.message;
  }
}

async function suggest() {
  const current = reset();
  el("number").replaceChildren();
  el("name").replaceChildren();
  try {
    const result = await request(input("infer"));
    if (version !== current) return;
    for (const column of ["number", "name"]) {
      const menu = el(column);
      result.headers.forEach((h, i) => menu.add(new Option((i + 1) + " · " + h)));
      menu.selectedIndex = column === "number" ? result.id : result.name;
    }
    if (result.id === -1 || result.name === -1) {
      el("error").textContent = "No close match for a heading. Choose both columns before exporting.";
      return;
    }
    await preview();
  } catch (e) {
    if (version === current) el("error").textContent = e.message;
  }
}

el("csv").oninput = () => {
  el("file").value = "";
  reset();
  el("number").replaceChildren();
  el("name").replaceChildren();
  el("error").textContent = "Sheet changed. Select Suggest columns to review it again.";
};
el("file").onchange = async () => {
  const file = el("file").files[0];
  const current = reset();
  const controls = ["csv", "infer", "number", "name"].map(el);
  el("csv").value = "";
  el("number").replaceChildren();
  el("name").replaceChildren();
  // Keep the picker available. Only the latest selection can unlock editing.
  controls.forEach(control => { control.disabled = true; });
  try {
    if (!file) return;
    if (file.size > 500000) {
      el("error").textContent = "Choose a CSV under 500 KB.";
      return;
    }
    const text = await file.text();
    if (version !== current) return;
    el("csv").value = text;
  } catch {
    if (version === current) {
      el("file").value = "";
      el("error").textContent = "Could not read this CSV. Choose the file again or paste the sheet.";
    }
    return;
  } finally {
    if (version === current) controls.forEach(control => { control.disabled = false; });
  }
  await suggest();
};
el("infer").onclick = suggest;
el("number").onchange = el("name").onchange = preview;
el("save").onclick = async () => {
  const controls = ["file","csv","infer","number","name","save"].map(el);
  controls.forEach(control => { control.disabled = true; });
  try {
    await request(input("export"));
    el("saved").hidden = false;
  } catch (e) {
    el("error").textContent = e.message;
    controls.forEach(control => { control.disabled = false; });
  }
};
suggest();
