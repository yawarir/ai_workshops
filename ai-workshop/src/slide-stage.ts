// Shared by the live player and the standalone HyperFrames exporter.
export const stageCSS = String.raw`
@font-face {
  font-family: Vazirmatn;
  src: url("fonts/vazirmatn.woff2");
}
* {
  box-sizing: border-box;
}
html,
body {
  margin: 0;
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  background: #f6f5f0;
  font-family: Vazirmatn, sans-serif;
  color: #202421;
}
a,
button,
summary {
  font: inherit;
}
a {
  color: inherit;
  text-decoration: none;
}
button,
summary {
  cursor: pointer;
}
a:focus-visible,
button:focus-visible,
summary:focus-visible {
  outline: 5px solid #8baa32;
  outline-offset: 6px;
}
.scene {
  position: absolute;
  inset: 0;
  width: 1920px;
  height: 1080px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  overflow: hidden;
}
.blue {
  background: #314be8;
  color: #fff;
}
.lime {
  background: #dcf881;
}
.paper {
  background: #f6f5f0;
}
.content {
  width: 100%;
  height: 100%;
  padding: 125px 120px 125px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 42px;
}
.body-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
  gap: 80px;
  align-items: center;
  min-height: 0;
}
.eyebrow {
  font-size: 28px;
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}
.eyebrow:before {
  content: "";
  width: 12px;
  height: 12px;
  background: currentColor;
  border-radius: 50%;
}
h1 {
  font-size: 76px;
  line-height: 1.45;
  margin: 0;
  white-space: pre-line;
  font-weight: 850;
  letter-spacing: -1.5px;
}
.subtitle {
  font-size: 33px;
  line-height: 1.8;
  margin: 22px 0 0;
  opacity: 0.85;
}
.points {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 28px;
}
.point {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 36px;
  line-height: 1.7;
  padding: 11px 0;
}
.point-index {
  font-size: 23px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border: 1px solid currentColor;
  border-radius: 12px;
  opacity: 0.7;
}
.num {
  direction: ltr;
  position: absolute;
  left: 120px;
  top: 62px;
  font-size: 27px;
  letter-spacing: 3px;
}
.scene-label {
  position: absolute;
  right: 120px;
  top: 62px;
  font-size: 25px;
  opacity: 0.7;
}
.stamp {
  position: absolute;
  bottom: 43px;
  right: 120px;
  font-size: 25px;
  opacity: 0.75;
}
.stamp-line {
  position: absolute;
  bottom: 89px;
  right: 120px;
  left: 120px;
  height: 1px;
  background: currentColor;
  opacity: 0.2;
}
.stage-rail {
  color: #202421;
  min-width: 0;
}
.rail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 27px;
  margin-bottom: 24px;
  color: inherit;
}
.blue .rail-header,
.blue .rail-note {
  color: #fff;
}
.rail-header > span {
  font-size: 22px;
  border: 1px solid currentColor;
  padding: 4px 12px;
  border-radius: 30px;
}
.stage-tools {
  display: grid;
  gap: 18px;
}
.stage-tool {
  display: flex;
  align-items: center;
  gap: 22px;
  border: 2px solid #202421;
  background: #fffef9;
  border-radius: 18px;
  padding: 23px 25px;
  box-shadow: 5px 6px 0 #202421;
  min-height: 124px;
}
.stage-tool:hover {
  transform: translate(-2px, -3px);
  box-shadow: 7px 9px 0 #202421;
}
.stage-tool-logo {
  height: 70px;
  width: 70px;
  display: grid;
  place-items: center;
  border: 1.5px solid #202421;
  border-radius: 16px;
  font:
    600 43px system-ui,
    sans-serif;
  flex-shrink: 0;
}
.stage-tool-copy {
  min-width: 0;
}
.stage-tool-name {
  display: block;
  text-align: right;
  font:
    750 35px system-ui,
    sans-serif;
  line-height: 1.2;
}
.stage-tool-role {
  font-size: 29px;
  line-height: 1.7;
  display: block;
  margin-top: 10px;
}
.stage-tool-arrow {
  margin-right: auto;
  font-size: 34px;
}
.rail-note {
  font-size: 24px;
  margin: 25px 0 0;
  opacity: 0.85;
  line-height: 1.8;
}
.many-tools .stage-tools {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.many-tools .stage-tool {
  padding: 19px 16px;
  min-height: 140px;
  gap: 12px;
  align-items: flex-start;
  flex-wrap: wrap;
}
.many-tools .stage-tool-logo {
  width: 46px;
  height: 46px;
  font-size: 28px;
  border-radius: 10px;
}
.many-tools .stage-tool-copy {
  flex: 1;
}
.many-tools .stage-tool-name {
  font-size: 29px;
}
.many-tools .stage-tool-role {
  font-size: 24px;
  margin-top: 10px;
}
.many-tools .stage-tool-arrow {
  font-size: 25px;
}
.stage-visual {
  background: #e9ece4;
  border: 2px solid #202421;
  border-radius: 28px;
  box-shadow: 8px 9px 0 #202421;
  padding: 42px;
  color: #202421;
  position: relative;
  min-height: 450px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 28px;
  background-image:
    linear-gradient(#20242108 1px, transparent 1px),
    linear-gradient(90deg, #20242108 1px, transparent 1px);
  background-size: 36px 36px;
}
.visual-symbol {
  height: 120px;
  width: 135px;
  display: grid;
  place-items: center;
  font:
    700 76px system-ui,
    sans-serif;
  background: #dcf881;
  border: 2px solid #202421;
  border-radius: 23px;
  box-shadow: 5px 6px 0 #202421;
  transform: rotate(-7deg);
  align-self: flex-end;
}
.visual-label {
  font-size: 26px;
  color: #58634e;
}
.visual-title {
  font-size: 43px;
  font-weight: 850;
  line-height: 1.6;
  margin: 0;
}
.visual-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.visual-tags span {
  font-size: 25px;
  line-height: 1.6;
  border: 1px solid #a7b29a;
  background: #fffef9;
  border-radius: 9px;
  padding: 8px 16px;
}
.blue .stage-visual {
  background-color: #f6f5f0;
}
.lime .visual-symbol {
  background: #314be8;
  color: white;
}
.flow-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  background: #e9ece4;
  color: #202421;
  border: 1px solid #c9d1bf;
  border-radius: 18px;
  padding: 22px 26px;
  box-shadow:
    inset 6px 6px 12px #dce1d4,
    inset -6px -6px 12px #fbfff4;
  flex-shrink: 0;
}
.flow-step {
  position: relative;
  padding: 0 16px 0 30px;
  min-width: 0;
}
.flow-step + .flow-step {
  border-right: 1px solid #b9c3aa;
}
.flow-step small {
  display: block;
  color: #5d6a50;
  font-size: 24px;
  margin-bottom: 8px;
}
.flow-step b {
  font-size: 32px;
  line-height: 1.7;
  font-weight: 650;
}
.flow-step:not(:last-child):after {
  content: "←";
  position: absolute;
  left: -25px;
  top: 25px;
  font-size: 30px;
}
.has-flow h1 {
  font-size: 68px;
}
.has-flow .subtitle {
  font-size: 30px;
  margin-top: 16px;
}
.has-flow .point {
  font-size: 32px;
  padding: 6px 0;
}
.has-flow .points {
  gap: 5px;
  margin-top: 20px;
}
.has-flow .stage-tool {
  min-height: 100px;
  padding: 16px 22px;
}
.has-flow .stage-tool-logo {
  height: 58px;
  width: 58px;
  font-size: 35px;
}
.has-flow .stage-tool-name {
  font-size: 31px;
}
.has-flow .stage-tool-role {
  font-size: 27px;
  margin-top: 6px;
}
.has-flow .rail-note {
  font-size: 23px;
  margin-top: 18px;
}
.has-flow .rail-header {
  font-size: 25px;
  margin-bottom: 18px;
}
.has-flow .stage-tools {
  gap: 15px;
}
.prompt-drawer {
  margin-top: 22px;
  color: #202421;
}
.prompt-drawer:not([open]) .prompt-body {
  display: none;
}
.prompt-drawer summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 27px;
  border: 2px solid #202421;
  border-radius: 12px;
  background: #dcf881;
  padding: 15px 22px;
  list-style: none;
  box-shadow: 4px 4px 0 #202421;
}
.prompt-drawer summary::-webkit-details-marker {
  display: none;
}
.prompt-drawer summary span {
  font-size: 23px;
}
.prompt-body {
  position: absolute;
  z-index: 10;
  left: 120px;
  right: 120px;
  bottom: 130px;
  max-height: 740px;
  overflow: auto;
  background: #fffef9;
  border: 3px solid #202421;
  border-radius: 20px;
  box-shadow: 9px 10px 0 #202421;
  padding: 40px;
}
.prompt-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 34px;
}
.prompt-heading button {
  border: 1px solid #202421;
  background: #f6f5f0;
  border-radius: 10px;
  font-size: 26px;
  padding: 9px 20px;
}
.prompt-text {
  font-size: 36px;
  line-height: 2;
  margin: 25px 0;
  white-space: pre-wrap;
}
.copy-prompt {
  font-size: 28px;
  border: 2px solid #202421;
  background: #314be8;
  color: white;
  border-radius: 11px;
  padding: 13px 25px;
}
.copy-status {
  font-size: 24px;
  margin-right: 20px;
}
.prompt-body > small {
  display: block;
  font-size: 24px;
  color: #58634e;
  margin-top: 20px;
}
.media {
  width: 100%;
  height: 600px;
  object-fit: contain;
  border-radius: 18px;
  min-width: 0;
  background: #e9ece4;
}
.half .body-grid {
  grid-template-columns: 1fr 1fr;
}
.side .body-grid {
  grid-template-columns: 1fr 0.8fr;
}
.has-media h1 {
  font-size: 66px;
}
.has-media .point {
  font-size: 31px;
}
.has-media .stage-rail {
  display: none;
}
.media-shelf {
  display: flex;
  align-items: center;
  gap: 15px;
  color: #202421;
  flex-wrap: wrap;
}
.media-shelf > span {
  font-size: 25px;
  margin-left: 10px;
}
.blue .media-shelf > span {
  color: white;
}
.media-tool {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border: 2px solid #202421;
  background: #fffef9;
  box-shadow: 3px 3px 0 #202421;
  border-radius: 12px;
  font:
    650 27px system-ui,
    sans-serif;
}
.media-tool i {
  font-style: normal;
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  border-radius: 7px;
}
.full .content {
  padding: 0;
}
.full .body-grid {
  display: block;
  height: 100%;
}
.full .media {
  height: 1080px;
  max-height: 1080px;
  background: transparent;
  border-radius: 0;
}
.full .copy {
  position: absolute;
  bottom: 155px;
  right: 120px;
  max-width: 1100px;
  padding: 22px 30px;
  background: #fffef9ed;
  color: #202421;
  border: 2px solid #202421;
  border-radius: 15px;
  z-index: 2;
}
.full h1 {
  font-size: 50px;
}
.full .points,
.full .eyebrow,
.full .subtitle,
.has-media .flow-strip {
  display: none;
}
.full .media-shelf {
  position: absolute;
  top: 100px;
  right: 120px;
  left: 120px;
  z-index: 3;
}
.full .scene-label,
.full .num,
.full .stamp,
.full .stamp-line {
  display: none;
}
.side .media-shelf,
.half .media-shelf,
.has-media.text .media-shelf {
  margin-top: -15px;
}
.has-media .content {
  gap: 25px;
}
.has-media:not(.full) .points {
  gap: 4px;
}
.has-media:not(.full) .media {
  height: 570px;
}
.full .media-tool {
  font-size: 24px;
}
.full .media-shelf > span {
  background: #fffef9;
  padding: 10px 15px;
  border-radius: 8px;
  color: #202421;
}
@media (prefers-reduced-motion: reduce) {
  *,
  *:before,
  *:after {
    transition: none !important;
    animation: none !important;
  }
}
`;
