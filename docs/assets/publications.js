// The complete list and year links work with scripting disabled.
const search = document.querySelector(".pub-search input");
const count = document.getElementById("pub-count");
const empty = document.getElementById("no-publications");
const defaultCount = count.textContent;
const normalize = text => text.normalize("NFKD").toLowerCase().replace(/[\s\p{Pd}]/gu, "");
const years = [...document.querySelectorAll(".pub-year")].map(section => ({
  section,
  link: document.querySelector(`.pub-controls a[href="#${section.id}"]`),
  papers: [...section.querySelectorAll(".publication")].map(paper => {
    const fields = [...paper.querySelectorAll("h3, .authors, .paper-meta")];
    return { paper, text: normalize([paper.id, ...fields.map(field => field.textContent)].join(" ")) };
  })
}));

function filterPublications() {
  const terms = search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
  let matches = 0;
  for (const { section, link, papers } of years) {
    let visible = 0;
    for (const { paper, text } of papers) {
      paper.hidden = !terms.every(term => text.includes(term));
      if (!paper.hidden) visible++;
    }
    section.hidden = link.hidden = !visible;
    matches += visible;
  }
  count.textContent = terms.length ? `${matches} ${matches === 1 ? "result" : "results"}` : defaultCount;
  empty.hidden = matches !== 0;
}

search.closest("label").hidden = false;
search.addEventListener("input", filterPublications);
window.addEventListener("pageshow", filterPublications);
empty.querySelector("button").addEventListener("click", () => {
  search.value = "";
  filterPublications();
  search.focus();
});
