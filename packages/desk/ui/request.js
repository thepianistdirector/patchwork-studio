"use strict";
const el = id => document.getElementById(id);
async function request(body) {
  const response = await fetch("/run", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Desk": document.querySelector('[name="desk-key"]').content },
    body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Reload the desk and try again.");
  return result;
}
