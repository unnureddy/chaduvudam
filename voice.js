// The phone's own voice. Free, and nothing to record. If the phone has no
// English voice, the game shows the sound in Telugu script instead.
var Voice = (function () {
  var synth = window.speechSynthesis, voices = [], onChange = null;
  function load() {
    voices = synth ? synth.getVoices() : [];
    if (onChange) onChange();
  }
  if (synth) {
    load();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', load);
    else synth.onvoiceschanged = load;
  }
  function find(lang, exact) {
    var match = voices.filter(function (v) {
      var l = v.lang.replace('_', '-').toLowerCase();
      return exact ? l === exact : l.indexOf(lang) === 0;
    });
    // Prefer a voice stored on the phone, so it works without internet.
    return match.filter(function (v) { return v.localService; })[0] || match[0] || null;
  }
  function english() { return find('en', 'en-in') || find('en', 'en-gb') || find('en', 'en-us') || find('en'); }
  function say(text, voice, rate) {
    if (!synth || !voice) return;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = rate;
    synth.speak(u);
  }
  return {
    hasEnglish: function () { return !!english(); },
    hasTelugu: function () { return !!find('te'); },
    english: function (text, slow) { say(text, english(), slow ? 0.45 : 0.8); },
    telugu: function (text) { say(text, find('te'), 0.9); },
    stop: function () { if (synth) synth.cancel(); },
    onChange: function (fn) { onChange = fn; }
  };
})();
