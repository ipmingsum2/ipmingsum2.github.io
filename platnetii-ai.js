(function () {
  var LS_KEY = "poe_api_key_encrypted_v1";
  var CACHE_KEY = "planetii_last_question_api_v1";
  var runtimeKey = null;

  if (window.__poePlanetiiInstalled) {
    if (window.__poePlanetiiShow) {
      window.__poePlanetiiShow("Already installed. Click Ask AI.");
    }
    return;
  }

  window.__poePlanetiiInstalled = true;

  function addStyles() {
    if (document.getElementById("poeAskAiStyles")) return;

    var s = document.createElement("style");
    s.id = "poeAskAiStyles";
    s.textContent =
      "#poeAskAiBtn{position:fixed;top:12px;right:12px;z-index:2147483647;background:#2563eb;color:white;border:0;border-radius:10px;padding:10px 14px;font:600 14px Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer}" +
      "#poeAskAiBtn:hover{background:#1d4ed8}" +
      "#poeAiAnswer{position:fixed;top:58px;right:12px;z-index:2147483647;width:min(460px,calc(100vw - 24px));max-height:74vh;overflow:auto;background:white;color:#111827;border:1px solid #d1d5db;border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.28);font:14px Arial,sans-serif}" +
      "#poeAiAnswerHeader{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#eff6ff;border-bottom:1px solid #dbeafe;border-radius:12px 12px 0 0;font-weight:700}" +
      "#poeAiAnswerBody{padding:12px;white-space:pre-wrap;line-height:1.45}" +
      "#poeAiClose{background:transparent;border:0;font-size:18px;cursor:pointer;color:#374151}";

    document.head.appendChild(s);
  }

  function show(text) {
    var box = document.getElementById("poeAiAnswer");

    if (!box) {
      box = document.createElement("div");
      box.id = "poeAiAnswer";
      box.innerHTML =
        '<div id="poeAiAnswerHeader">' +
        "<span>AI Answer</span>" +
        '<button id="poeAiClose">x</button>' +
        "</div>" +
        '<div id="poeAiAnswerBody"></div>';

      document.body.appendChild(box);

      box.querySelector("#poeAiClose").onclick = function () {
        box.remove();
      };
    }

    box.querySelector("#poeAiAnswerBody").textContent = String(text);
  }

  window.__poePlanetiiShow = show;

  function b64(buf) {
    var bytes = new Uint8Array(buf);
    var s = "";
    for (var i = 0; i < bytes.length; i++) {
      s += String.fromCharCode(bytes[i]);
    }
    return btoa(s);
  }

  function unb64(str) {
    var bin = atob(str);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) {
      arr[i] = bin.charCodeAt(i);
    }
    return arr;
  }

  async function derive(pass, salt) {
    var enc = new TextEncoder();
    var base = await crypto.subtle.importKey(
      "raw",
      enc.encode(pass),
      "PBKDF2",
      false,
      ["deriveKey"]
    );

    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 250000,
        hash: "SHA-256"
      },
      base,
      {
        name: "AES-GCM",
        length: 256
      },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptText(text, pass) {
    var enc = new TextEncoder();
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var key = await derive(pass, salt);
    var cipher = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv
      },
      key,
      enc.encode(text)
    );

    return JSON.stringify({
      v: 1,
      kdf: "PBKDF2",
      hash: "SHA-256",
      iter: 250000,
      alg: "AES-GCM",
      salt: b64(salt),
      iv: b64(iv),
      data: b64(cipher)
    });
  }

  async function decryptText(blob, pass) {
    var obj = JSON.parse(blob);
    var salt = unb64(obj.salt);
    var iv = unb64(obj.iv);
    var data = unb64(obj.data);
    var key = await derive(pass, salt);

    var plain = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv
      },
      key,
      data
    );

    return new TextDecoder().decode(plain);
  }

  async function getPoeKey() {
    if (runtimeKey) return runtimeKey;

    var stored = localStorage.getItem(LS_KEY);

    if (stored) {
      var pass = prompt(
        "Enter your encryption key/passphrase to unlock your stored Poe API key:"
      );

      if (!pass) {
        throw new Error("No encryption passphrase entered.");
      }

      try {
        runtimeKey = await decryptText(stored, pass);
        return runtimeKey;
      } catch (e) {
        throw new Error(
          "Could not decrypt Poe API key. Wrong passphrase or corrupted localStorage data."
        );
      }
    }

    var api = prompt("Enter your Poe API key to store encrypted:");

    if (!api) {
      throw new Error("No Poe API key entered.");
    }

    var pass1 = prompt(
      "Create an encryption key/passphrase for storing this Poe API key:"
    );

    if (!pass1) {
      throw new Error("No encryption passphrase entered.");
    }

    var pass2 = prompt("Re-enter the encryption key/passphrase to confirm:");

    if (pass1 !== pass2) {
      throw new Error("Encryption passphrases did not match.");
    }

    var encrypted = await encryptText(api.trim(), pass1);
    localStorage.setItem(LS_KEY, encrypted);
    runtimeKey = api.trim();

    return runtimeKey;
  }

  function decodeEntities(s) {
    var t = document.createElement("textarea");
    t.innerHTML = String(s == null ? "" : s);
    return t.value;
  }

  function mathToText(s) {
    s = String(s == null ? "" : s);

    s = s.replace(
      /<mfrac>\s*<mn>([\s\S]*?)<\/mn>\s*<mn>([\s\S]*?)<\/mn>\s*<\/mfrac>/gi,
      "($1)/($2)"
    );

    s = s.replace(
      /<msup>\s*<mn>([\s\S]*?)<\/mn>\s*<mn>([\s\S]*?)<\/mn>\s*<\/msup>/gi,
      "$1^$2"
    );

    s = s.replace(
      /<msup>\s*<mi>([\s\S]*?)<\/mi>\s*<mn>([\s\S]*?)<\/mn>\s*<\/msup>/gi,
      "$1^$2"
    );

    s = s.replace(/<mi>([\s\S]*?)<\/mi>/gi, "$1");
    s = s.replace(/<mn>([\s\S]*?)<\/mn>/gi, "$1");
    s = s.replace(/<mo>([\s\S]*?)<\/mo>/gi, "$1");
    s = s.replace(/<br\s*\/?>/gi, "\n");
    s = s.replace(/<[^>]+>/g, " ");

    return s.replace(/\s+/g, " ").trim();
  }

  function clean(s) {
    return decodeEntities(mathToText(s || ""));
  }

  function parseEngineResponse(raw) {
    var outer = raw;

    if (typeof outer === "string") {
      outer = JSON.parse(outer);
    }

    var j = null;

    if (outer && outer.map && outer.map.json) {
      j = outer.map.json;
    } else if (outer && outer.json) {
      j = outer.json;
    }

    if (typeof j === "string") {
      j = JSON.parse(j);
    }

    return {
      outer: outer,
      data: j
    };
  }

  function getAnswerItems(data) {
    var out = [];
    var answers = data && data.answers ? data.answers : {};

    Object.keys(answers)
      .sort()
      .forEach(function (key) {
        var m = key.match(/^answer_([a-z])$/i);

        if (m && answers[key]) {
          out.push({
            letter: m[1].toUpperCase(),
            name: answers[key].answername || m[1],
            text: clean(answers[key].answertext || "")
          });
        }
      });

    return out;
  }

  function visualInfo(data) {
    var v = data && data.contentVa && data.contentVa.value;

    if (!v) return "";

    var s = String(v);
    var m = s.match(/<content>([\s\S]*?)<\/content>/i);
    var content = m ? m[1] : "";

    m = s.match(/<contenttype>([\s\S]*?)<\/contenttype>/i);
    var type = m ? m[1] : "";

    m = s.match(/<description>([\s\S]*?)<\/description>/i);
    var desc = m ? m[1] : "";

    var out = [];

    if (desc) out.push("Visual description: " + clean(desc));
    if (content) out.push("Visual aid file: " + decodeEntities(content));
    if (type) out.push("Visual aid type: " + decodeEntities(type));

    return out.join("\n");
  }

  function solutionInfo(data) {
    var v = data && data.contentDs && data.contentDs.value;

    if (!v) return "";

    return clean(v);
  }

  function summarizeQuestion(parsed) {
    var data = parsed.data || {};
    var lines = [];
    var qn =
      parsed.outer && parsed.outer.map ? parsed.outer.map.qn : "unknown";
    var answerType =
      data.answertype == null ? "unknown" : data.answertype;

    lines.push("Question ID: " + qn);
    lines.push(
      "Question type: " +
        (data.questiontype == null ? "unknown" : data.questiontype)
    );
    lines.push("Answer type: " + answerType);

    if (String(answerType) === "3") {
      lines.push("This appears to be a textbox/free-response answer question.");
    }

    lines.push("Question: " + clean(data.questiontext || ""));

    var vi = visualInfo(data);
    if (vi) lines.push(vi);

    if (data.answers && data.answers.displayanswer) {
      lines.push("Display/input format: " + clean(data.answers.displayanswer));
    }

    var answers = getAnswerItems(data);

    if (answers.length) {
      if (String(answerType) === "3" || answers.length === 1) {
        lines.push("Expected textbox/free-response answer value(s) from API:");
        answers.forEach(function (x) {
          lines.push("- " + x.text);
        });
      } else {
        lines.push("Choices:");
        answers.forEach(function (x) {
          lines.push(x.letter + ". " + x.text);
        });
      }
    }

    var sol = solutionInfo(data);
    if (sol) {
      lines.push("Descriptive solution from API: " + sol);
    }

    var inputs = Array.prototype.slice
      .call(
        document.querySelectorAll(
          'input[type="text"],input:not([type]),textarea'
        )
      )
      .filter(function (x) {
        return x.offsetParent !== null;
      });

    if (inputs.length) {
      lines.push("Visible textbox/free-response fields on page: " + inputs.length);

      inputs.forEach(function (x, i) {
        lines.push(
          "Textbox " + (i + 1) + " current value: " + (x.value || "(empty)")
        );
      });
    }

    return lines.join("\n");
  }

  function saveApiResponse(url, text) {
    try {
      if (
        !/sTestQMobile/i.test(String(url || "")) &&
        String(text || "").indexOf("questiontext") < 0
      ) {
        return;
      }

      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          time: Date.now(),
          url: String(url || ""),
          text: String(text || "")
        })
      );
    } catch (e) {}
  }

  function installInterceptors() {
    if (window.__poePlanetiiInterceptorsInstalled) return;

    window.__poePlanetiiInterceptorsInstalled = true;

    var oldFetch = window.fetch;

    if (oldFetch) {
      window.fetch = async function () {
        var args = arguments;
        var res = await oldFetch.apply(this, args);

        try {
          var url = String((args[0] && args[0].url) || args[0] || "");

          res
            .clone()
            .text()
            .then(function (t) {
              saveApiResponse(url, t);
            })
            .catch(function () {});
        } catch (e) {}

        return res;
      };
    }

    var XHR = window.XMLHttpRequest;

    if (XHR) {
      var oldOpen = XHR.prototype.open;
      var oldSend = XHR.prototype.send;

      XHR.prototype.open = function (method, url) {
        this.__poe_url = url;
        return oldOpen.apply(this, arguments);
      };

      XHR.prototype.send = function () {
        this.addEventListener("load", function () {
          try {
            saveApiResponse(
              String(this.__poe_url || ""),
              String(this.responseText || "")
            );
          } catch (e) {}
        });

        return oldSend.apply(this, arguments);
      };
    }
  }

  function getCachedQuestion() {
    try {
      var x = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");

      if (x && x.text) {
        return parseEngineResponse(x.text);
      }
    } catch (e) {}

    return null;
  }

  async function tryFetchCurrentApi() {
    var qs = new URLSearchParams(location.search);

    if (
      !qs.has("test_id") ||
      !qs.has("assignment_id") ||
      !qs.has("question_seq")
    ) {
      return null;
    }

    var u = new URL("/mobile/sTestQMobile", location.origin);

    qs.forEach(function (v, k) {
      u.searchParams.set(k, v);
    });

    if (!u.searchParams.has("duration")) {
      u.searchParams.set("duration", String(Date.now() % 1000000));
    }

    var r = await fetch(u.href, {
      credentials: "include",
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        Accept: "*/*"
      }
    });

    if (!r.ok) {
      throw new Error("Question API fetch failed " + r.status);
    }

    var t = await r.text();

    saveApiResponse(u.href, t);

    return parseEngineResponse(t);
  }

  async function findQuestion() {
    var p = getCachedQuestion();

    if (p && p.data && p.data.questiontext) return p;

    p = await tryFetchCurrentApi();

    if (p && p.data && p.data.questiontext) return p;

    return null;
  }

  async function callPoe(key, text) {
    var promptText =
      "Solve this question. Return only the final answer first. " +
      "If multiple choice, include the letter and answer text. " +
      "If it is a textbox/free-response question, return the exact value(s) that should be typed. " +
      "If a display/input format is given, format the answer according to it. " +
      "If a descriptive solution is included, use it.\n\n" +
      text;

    var r = await fetch("https://api.poe.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "GPT-5.4",
        stream: false,
        messages: [
          {
            role: "user",
            content: promptText
          }
        ],
        temperature: 0.1
      })
    });

    if (!r.ok) {
      var tx = await r.text();
      throw new Error("Poe API error " + r.status + ": " + tx.slice(0, 500));
    }

    var j = await r.json();

    return (
      (j.choices &&
        j.choices[0] &&
        j.choices[0].message &&
        j.choices[0].message.content) ||
      JSON.stringify(j, null, 2)
    );
  }

  async function ask() {
    try {
      show("Finding API question data...");

      var key = await getPoeKey();
      var parsed = await findQuestion();

      if (!parsed) {
        show(
          "Could not find question API data yet. Run this bookmarklet, then go to the next/reload question so it can intercept /mobile/sTestQMobile, then click Ask AI again."
        );
        return;
      }

      var text = summarizeQuestion(parsed);

      show("Asking GPT-5.4...\n\n" + text);

      var ans = await callPoe(key, text);

      show(ans);
    } catch (e) {
      show("Error: " + e.message);
    }
  }

  function resetStoredKey() {
    localStorage.removeItem(LS_KEY);
    runtimeKey = null;
    show(
      "Stored encrypted Poe API key removed. Click Ask AI again to set a new one."
    );
  }

  installInterceptors();
  addStyles();

  var btn = document.getElementById("poeAskAiBtn");

  if (!btn) {
    btn = document.createElement("button");
    btn.id = "poeAskAiBtn";
    btn.textContent = "Ask AI";
    document.body.appendChild(btn);
  }

  btn.onclick = ask;

  btn.oncontextmenu = function (e) {
    e.preventDefault();
    resetStoredKey();
  };

  show(
    "Ask AI installed. It now handles multiple choice and textbox/free-response API answers."
  );
})();