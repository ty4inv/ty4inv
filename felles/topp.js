// Toppmenyen til undersidene. Legg <ty4inv-topp></ty4inv-topp> øverst i <body>,
// så får siden en lenke tilbake til forsiden. Bruk den sammen med stil.css.
(function () {
  // Finner roten av nettsiden ut fra hvor denne fila ligger,
  // så lenken virker uansett hvor dypt siden din ligger.
  const rot = new URL("..", document.currentScript.src).href;
  const hjem = location.protocol === "file:" ? rot + "index.html" : rot;

  class Ty4invTopp extends HTMLElement {
    connectedCallback() {
      if (this.firstChild) return;

      const lenke = document.createElement("a");
      lenke.href = hjem;
      lenke.textContent = "← ty4inv.no";

      const inn = document.createElement("div");
      inn.className = "topp__inn";
      inn.append(lenke);

      const nav = document.createElement("nav");
      nav.className = "topp";
      nav.setAttribute("aria-label", "Til forsiden");
      nav.append(inn);

      this.append(nav);
    }
  }

  customElements.define("ty4inv-topp", Ty4invTopp);
})();
