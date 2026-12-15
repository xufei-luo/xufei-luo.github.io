const recordDetails = document.querySelectorAll('[data-record]');
const recordLists = document.querySelectorAll('[data-record-list]');
let recordDataPromise;

const spiritADoi = '10.1111/jebm.70208';
const latestEnglishPublications = [
  'Ozaki A, Hara A, Nakagomi A, Tyagi A, Obuchi T, Mizutani H, Hirakawa T, Wada M, Gonda K, Tachibana K, Luo X, Estill J, Chen Y, Narimatsu H, Shimmura H, Tabuchi T. Generative AI adoption and health-related use in cancer and chronic illness: a Japanese internet-panel survey. Health Policy and Technology. Published online December 12, 2026. doi:10.1016/j.hlpt.2026.101398. (article)',
  'Mann SP, Aboy M, Seah JJ, Lin Z, Luo X, Rodger D, Zohny H, Minssen T, Savulescu J, Earp BD. AI and the future of academic peer review. Patterns. Published online December 1, 2026. doi:10.1016/j.patter.2026.101751. (perspective)',
  `Duan Y, Lin H, Zhou Z, Lee MS, Alraek T, Chan AW, Chen Y, Lee YS, Kim TH, Liu J, Liu C, Guo Y, Yan S, He X, Shi L, Xu Z, Luo X, Sng KS, Ngeh E, Spruyt K, Lee B, Poini A, Giovanardi CM, Estill J, Matsuura Y, Birch S, Min LS, Bian Z, Yu L. SPIRIT-A: An extension of SPIRIT 2025 for acupuncture clinical trial protocols. Journal of Evidence-Based Medicine. Published online November 9, 2026. doi:${spiritADoi}. (IF:4.7, reporting guideline)`,
  'Chen Y, Luo X, Zhang L. The second step: Making medical AI answerable to evidence. AI Evidence-Based Medicine. 2026;1(2):53-55. doi:10.1097/ai9.0000000000000015. (editorial)',
  'Wang L, Luo X, Zhang J, Wu M, Wang X, Zhao J, Estill J, Shao R. What can artificial intelligence do for randomized controlled trials?: A scoping review. AI Evidence-Based Medicine. 2026;1(2):76-86. doi:10.1097/ai9.0000000000000019. (review)',
  'Wang Q, Luo X, Ma Y, Wang Z, Zhang L, Chen Y. Artificial intelligence in the guideline enterprise: insights from GIN 2026. AI Evidence-Based Medicine. Published online October 12, 2026. doi:10.1097/ai9.0000000000000025. (editorial)',
  'Wang B, Luo X, Chen Y, Estill J. Encouraging Versus Neutral Prompts in Large Language Model-Based Appraisal of Clinical Guidelines Using AGREE II. J Evid Based Med. 2026;19(3):e70190. doi:10.1111/jebm.70190. (IF=4.7, letter)',
  'Zhang J, Shi Q, Liu H, Luo X, Yang Z, Li Z, Wang B, Qin Y, Lai H, Chen Y; ADVANCED Working Group. A Comparative Study of ad^Writer and Human Evaluations of Guideline Reporting Quality: Performance of ChatGPT and DeepSeek. J Evid Based Med. 2026 Oct 6:e70193. doi:10.1111/jebm.70193. (IF=4.7, research)',
  'Liu J, Zhang Y, Lai H, Han M, Ma N, Du S, Zhao W, Xia D, Tong B, Liu Y, Pan B, Wang X, Wang B, Luo X, Li Y, Estill J, Li S, Cui H, Xiao L, Ge L. Impact of LLM-supported patient education on patient perspectives and patient-reported outcomes: a mixed-methods systematic review. npj Digital Medicine. 2026 Sep 10. doi:10.1038/s41746-026-03228-7. (IF=18.0, research)',
  'Duan Y, Shi L, He X, Moher D, Bian Z, Lee MS, Alraek T, Lee YS, Kim TH, Lee H, Spruyt K, Liu J, Liu C, Guo Y, Yan S, Lee B, Negh E, Poini A, Giovanardi CM, Zaslawski C, Estill J, Matsuura Y, Birch S, Sng KS, Lopes L, Min LS, Xu Z, Luo X, Chen Y, Yu L. CONSORT-A 2026: An Extended Reporting Guideline for Acupuncture Randomized Controlled Trials. Integrative Medicine Research. 2026 Oct 10:101405. doi:10.1016/j.imr.2026.101405. (IF=4.9, reporting guideline)'
];

function getRecordData() {
  if (!recordDataPromise) {
    recordDataPromise = fetch('records.json?v=chinese-73').then((response) => {
      if (!response.ok) throw new Error('Unable to load record data');
      return response.json();
    });
  }
  return recordDataPromise;
}

function guidelinePublicationYear(item) {
  const citation = item.textContent.split(/Project leads?\s*:|My role\s*:/i, 1)[0];
  return Number(citation.match(/,\s*((?:19|20)\d{2})\.\s*$/)?.[1] ?? 0);
}

function renderRecord(container, record) {
  container.replaceChildren();
  const items = document.createElement('div');
  items.className = 'record-items';
  let current = [];
  let skippingBooks = false;
  let skippingConferenceSupplement = false;
  let publicationNumber = null;
  let insertedLatestPublications = false;

  const appendCurrent = () => {
    if (!current.length) return;
    const item = document.createElement('p');
    item.className = 'record-item';
    const text = current.join(' ');
    item.textContent = publicationNumber === null
      ? text
      : `${++publicationNumber}. ${text.replace(/^\d{1,3}\.\s+/, '')}`;
    const doiIndex = item.textContent.indexOf(spiritADoi);
    if (doiIndex !== -1) {
      const citation = item.textContent;
      const doiLink = document.createElement('a');
      doiLink.href = `https://doi.org/${spiritADoi}`;
      doiLink.textContent = spiritADoi;
      doiLink.style.textDecoration = 'underline';
      item.replaceChildren(citation.slice(0, doiIndex), doiLink, citation.slice(doiIndex + spiritADoi.length));
    }
    emphasizeNames(item);
    items.append(item);
    current = [];
  };

  record.pages.forEach((page) => {
    page.text.split('\n').map((line) => line.trim()).filter(Boolean).forEach((line) => {
      if (/^Books \(n=\d+\)/i.test(line)) {
        appendCurrent();
        skippingBooks = true;
        return;
      }
      if (skippingBooks) return;
      if (record.title === 'Full conference abstract record' && /^(Programs|Patents and Software Copyrights)$/i.test(line)) {
        appendCurrent();
        skippingConferenceSupplement = true;
        return;
      }
      if (skippingConferenceSupplement) return;
      if (/^Projects \(Most/i.test(line)) return;
      if (/^(Publications \(in|Conference Abstracts)/i.test(line)) {
        appendCurrent();
        const category = document.createElement('p');
        category.className = 'record-category';
        if (/^Publications \(in English/i.test(line)) {
          category.textContent = 'Publications (in English, n=127)';
        } else if (/^Publications \(in Chinese/i.test(line)) {
          category.textContent = 'Publications (in Chinese, n=73)';
        } else {
          category.textContent = line.replace(/\s*\(n=\d+\)/i, '');
        }
        items.append(category);
        publicationNumber = /^Publications \(in/i.test(line) ? 0 : null;
      } else if (/^(\d{1,3}\.\s+(?=[A-Z\u4e00-\u9fff])|⚫)/.test(line)) {
        if (record.title === 'Full publication record' && !insertedLatestPublications && /^46\.\s/.test(line)) {
          appendCurrent();
          latestEnglishPublications.forEach((publication) => {
            current = [publication];
            appendCurrent();
          });
          insertedLatestPublications = true;
        }
        appendCurrent();
        current = [line];
      } else if (current.length) {
        current.push(line);
      }
    });
  });
  appendCurrent();
  if (container.dataset.recordList === 'guidelines') {
    const ordered = Array.from(items.children).sort(
      (a, b) => guidelinePublicationYear(b) - guidelinePublicationYear(a)
    );
    ordered.forEach((item, index) => {
      item.firstChild.textContent = item.firstChild.textContent.replace(/^\d+\.\s+/, `${index + 1}. `);
    });
    items.replaceChildren(...ordered);
  }
  container.append(items);
}

recordDetails.forEach((details) => {
  details.addEventListener('toggle', async () => {
    if (!details.open || details.dataset.loaded === 'true') return;

    const output = details.querySelector('.record-output');
    output.textContent = 'Loading complete record…';
    try {
      const data = await getRecordData();
      renderRecord(output, data[details.dataset.record]);
      details.dataset.loaded = 'true';
    } catch {
      output.textContent = 'The complete record could not be loaded. Please refresh and try again.';
    }
  });
});

recordLists.forEach(async (output) => {
  try {
    const data = await getRecordData();
    renderRecord(output, data[output.dataset.recordList]);
  } catch {
    output.textContent = 'The complete record could not be loaded. Please refresh and try again.';
  }
});
