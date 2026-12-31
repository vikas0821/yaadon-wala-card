// Page text in English and Hindi. Elements point to a key with data-i18n.
const UI = {
  en: {
    pageTitle: "Happy New Year 2027 — Yaadon Wala Card",
    title: "Happy New Year 2027",
    brand: "Yaadon Wala Card",
    tagline: "Make a New Year greeting card, just like the ones from childhood. Type a name and send your wishes.",
    to: "Who is the card for?", toHint: "e.g. Rahul",
    from: "Your name (optional)", fromHint: "e.g. Priya",
    kind: "They are your",
    colleague: "Office colleague", boss: "Manager / Senior", friend: "Friend",
    family: "Family", elder: "Teacher / Elder", special: "Someone special",
    cardLang: "Card language",
    make: "Make my New Year card 💌",
    shuffle: "Another design", replay: "Open again", gif: "Download GIF",
    image: "Download image", share: "Share",
    making: "Making GIF...",
    gifError: "Could not make the GIF. Please check your internet connection and try again.",
    footer: "When you make a card, the names, relationship, language and time are saved by the site owner.",
    gotCard: "You've got a card!", tap: "Tap the envelope to open",
    envelopeTo: "To",
  },
  hi: {
    pageTitle: "नव वर्ष 2027 मुबारक — यादों वाला कार्ड",
    title: "नव वर्ष 2027 मुबारक",
    brand: "यादों वाला कार्ड",
    tagline: "बचपन जैसा नए साल का ग्रीटिंग कार्ड बनाइए। नाम लिखिए और अपनी शुभकामनाएँ भेजिए।",
    to: "कार्ड किसके लिए है?", toHint: "जैसे: राहुल",
    from: "आपका नाम (ज़रूरी नहीं)", fromHint: "जैसे: प्रिया",
    kind: "रिश्ता",
    colleague: "ऑफ़िस के साथी", boss: "मैनेजर / सीनियर", friend: "दोस्त",
    family: "परिवार", elder: "गुरु / बड़े", special: "कोई ख़ास",
    cardLang: "कार्ड की भाषा",
    make: "मेरा न्यू ईयर कार्ड बनाओ 💌",
    shuffle: "दूसरा डिज़ाइन", replay: "फिर से खोलें", gif: "GIF डाउनलोड",
    image: "फ़ोटो डाउनलोड", share: "शेयर करें",
    making: "GIF बन रही है...",
    gifError: "GIF नहीं बन पाई। इंटरनेट देखकर दोबारा कोशिश करें।",
    footer: "कार्ड बनाने पर नाम, रिश्ता, भाषा और समय साइट के मालिक के पास सेव होते हैं।",
    gotCard: "आपके लिए कार्ड आया है!", tap: "खोलने के लिए लिफ़ाफ़े को छुएँ",
    envelopeTo: "प्रति",
  },
};

let uiLang = "en";

function setUiLang(lang) {
  uiLang = Object.hasOwn(UI, lang) ? lang : "en";
  const text = UI[uiLang];
  document.documentElement.lang = uiLang;
  document.title = text.pageTitle;
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = text[el.dataset.i18n];
  for (const el of document.querySelectorAll("[data-i18n-hint]")) el.placeholder = text[el.dataset.i18nHint];
  for (const button of document.querySelectorAll("[data-ui]")) {
    button.setAttribute("aria-pressed", String(button.dataset.ui === uiLang));
  }
}

// Storage can be blocked, so remembering the choice is best effort.
const savedUiLang = () => { try { return localStorage.getItem("uiLang"); } catch { return null; } };
const saveUiLang = (lang) => { try { localStorage.setItem("uiLang", lang); } catch {} };
