/* Keep external-tool launches in the host page, outside the player sandbox. */
window.wireWorkshopTools = function (player) {
  const frame = player.iframeElement;
  if (!frame) return;
  function bind() {
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.querySelectorAll("a.stage-tool, a.media-tool").forEach((link) => {
      if (link.dataset.hostLinked) return;
      link.dataset.hostLinked = "true";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        // URLs come only from the app's tool registry, never imported deck text.
        window.open(link.href, "_blank", "noopener,noreferrer");
      });
    });
  }
  frame.addEventListener("load", bind);
  bind();
};
