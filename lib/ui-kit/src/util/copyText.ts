export const copyText = (text: string) => {
  const id = "copy-paste-buffer";
  let buffer = document.getElementById("copy-paste-buffer") as HTMLInputElement | null;
  if (!buffer) {
    buffer = document.createElement("input");
    buffer.id = id;
    buffer.style.position = "absolute";
    buffer.style.left = "-9999px";
    document.body.appendChild(buffer);
  }

  // Select the text field
  buffer.value = text;
  buffer.select();
  buffer.setSelectionRange(0, 99999); // For mobile devices

  // Copy the text inside the text field
  navigator.clipboard.writeText(buffer.value);
}
