export const $ = (id) => document.getElementById(id);
export const note = (text) => ($("notice").textContent = text);
export function save(text, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
