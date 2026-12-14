document.addEventListener("DOMContentLoaded", function() {

  // Get code blocks
  const codeblocks = document.querySelectorAll("pre code");

  // Iterate over each to perform modifications
  codeblocks.forEach((codeblock) => {
    const pre = codeblock.closest("pre");
    if (!pre) return;

    // Keep the button outside the scrolling <pre>, so it stays put
    // when long code lines are scrolled horizontally.
    let buttonHost = pre.closest("div.highlight");
    if (!buttonHost) {
      const container = document.createElement("div");
      container.className = "code-container";
      pre.parentNode.insertBefore(container, pre);
      container.appendChild(pre);
      buttonHost = container;
    }

    const hasCopyButton = Array.from(buttonHost.children).some((child) =>
      child.classList.contains("copy-button") || child.classList.contains("copy-success")
    );
    if (hasCopyButton) return;

    // Create copy button
    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "copy-button";
    copyButton.setAttribute("aria-label", (window.KH_I18N && window.KH_I18N.copyCode) || "复制代码");

    // Copy clicked closure
    copyButton.addEventListener("click", () => {
      copyButton.className = "copy-success";
      setTimeout(() => {
        copyButton.className = "copy-button";
      }, 1000);
      const code = codeblock.textContent;
      navigator.clipboard.writeText(code);
    });

    // Add the copy button to the non-scrolling host
    buttonHost.appendChild(copyButton);
  })
});
