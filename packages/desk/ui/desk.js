let state;
let generation = 0;
let saving = false;
let borrowerEdit = 0;
const desk = () => el("counter").value;
const policy = () => state.desks[desk()];

function clearReview() {
  el("diff").textContent = "";
  el("apply").disabled = true;
}
function draw() {
  clearReview();
  el("check").hidden = !policy().membersOnly;
  el("rule").textContent = "Return rule · " + policy().returnMode + " · revision " + policy().revision;
  el("design").value = JSON.stringify(policy(), null, 2);
  el("count").textContent = state.items.filter(i => !i.loan && !i.hold).length + " available";
  el("history").textContent = state.history + " events · database version " + state.version;
  const selected = el("item").value;
  el("item").replaceChildren();
  el("list").replaceChildren();
  for (const item of state.items) {
    el("item").add(new Option(item.name + " · " + item.id, item.id));
    const row = document.createElement("li");
    row.className = "row split";
    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.name + " · " + item.id;
    const text = document.createElement("p");
    text.className = "muted";
    text.textContent = item.loan ? "Out to " + item.borrower + " · " + item.owner
      : item.hold ? "Inspection required at " + item.hold : "Available";
    info.append(name, text);
    row.append(info);
    if (item.loan || item.hold) {
      const button = document.createElement("button");
      button.textContent = item.loan ? "Return" : "Clear inspection";
      button.disabled = !!item.hold && item.hold !== desk();
      button.setAttribute("aria-label", button.textContent + " " + item.name + " " + item.id);
      button.onclick = () => act({ op: item.loan ? "return" : "clear", item: item.id,
        loan: item.loan ?? item.holdLoan, desk: desk() }, item.loan ? "Return recorded." : "Inspection cleared.");
      row.append(button);
    }
    el("list").append(row);
  }
  if (selected) el("item").value = selected;
}
async function act(input, message) {
  if (saving) return;
  const current = ++generation;
  const edit = borrowerEdit;
  saving = input.op !== "state";
  if (saving) {
    clearReview();
    el("reload").disabled = true;
    document.querySelector("form button").disabled = true;
    for (const button of el("list").querySelectorAll("button")) button.disabled = true;
  }
  el("message").textContent = el("error").textContent = "";
  try {
    const result = await request(input);
    if (current !== generation) return;
    state = result;
    if (input.op === "lend" && edit === borrowerEdit) {
      el("borrower").value = "";
      el("member").checked = false;
    }
    el("message").textContent = message;
  } catch (e) {
    if (current !== generation) return;
    el("error").textContent = e.message;
    if (!el("borrower").value.trim() && input.op === "lend") el("borrower").focus();
  } finally {
    if (current === generation) {
      saving = false;
      el("reload").disabled = false;
      document.querySelector("form button").disabled = false;
      if (state) draw();
    }
  }
}
el("borrower").oninput = () => { borrowerEdit++; el("member").checked = false; };
document.querySelector("form").onsubmit = event => {
  event.preventDefault();
  act({ op: "lend", desk: desk(), item: el("item").value, borrower: el("borrower").value,
    member: el("member").checked }, "Loan saved.");
};
el("counter").onchange = () => {
  borrowerEdit++;
  el("member").checked = false;
  el("patch").value = "";
  if (state && !saving) draw();
};
el("reload").onclick = () => act({ op: "state" }, "Inventory refreshed.");
el("sample").onclick = () => {
  if (!state || saving) return;
  clearReview();
  el("patch").value = JSON.stringify({ format: "desk-change/2", target: policy().target,
    baseRevision: policy().revision, baseReturnMode: policy().returnMode, changes: { returnMode: "inspect" } }, null, 2);
};
el("patch").oninput = clearReview;
el("review").onclick = async () => {
  clearReview();
  if (saving) return;
  const current = generation;
  const source = el("patch").value;
  const counter = desk();
  try {
    const patch = JSON.parse(source);
    const result = await request({ op: "review", desk: counter, patch });
    if (current !== generation || source !== el("patch").value || counter !== desk()) return;
    el("diff").textContent = counter + " · " + result.before.returnMode + " → " + result.after +
      ". Membership requirements stay unchanged.";
    el("apply").disabled = false;
    el("apply").onclick = () => act({ op: "apply", desk: counter, patch }, "Updated the return rule.");
  } catch (e) {
    if (current === generation && source === el("patch").value && counter === desk()) {
      el("diff").textContent = e.message;
    }
  }
};
act({ op: "state" }, "");
