  try{//Debugging evar logic. Requires s.apl(), adjust the DL name. Meant to run from doPlugins(). This is for Appmeasurement rather than WebSDK, but little changes when switched to WebSDK.

  function aiUserAgentMatch() {
    try {
      const userAgent = window?.navigator?.userAgent || "";
      const aiAgents = [
        // OpenAI, Anthropic, Perplexity
        "GPTBot", "ChatGPT-User", "ChatGPT Agent", "OAI-SearchBot", "OAI-AdsBot",
        "ClaudeBot", "Claude-(?:User|SearchBot|Web|Agent|Code)", "anthropic-ai",
        "PerplexityBot", "Perplexity-User",
        // Google, Apple, Amazon, Microsoft, Meta
        "Google-(?:Agent|CloudVertexBot|Firebase|Gemini-CLI|GeminiNotebook|NotebookLM)", "GoogleAgent-(?:Mariner|URLContext)",
        "GoogleOther(?:-Image|-Video)?", "Gemini-Deep-Research", "CloudVertexBot", "NotebookLM",
        "Applebot", "Amazonbot", "AmazonBuyForMe", "Amzn-(?:SearchBot|User)", "amazon-(?:kendra|QBusiness)", "bedrockbot", "NovaAct",
        "AzureAI-SearchBot", "meta-(?:externalagent|externalfetcher|webindexer)", "FacebookBot",
        // Other model vendors
        "MistralAI-(?:User|Index|Training)", "cohere-(?:ai|training-data-crawler)", "GrokBot", "Grok Bot", "xAI-Grok",
        "DeepSeekBot", "Bytespider", "DoubaoBot", "TikTokSpider", "QwenBot", "TongyiBot", "ChatGLM-Spider", "ERNIEBot", "YiyanBot",
        "Hunyuan", "PanguBot", "PetalBot", "KimiBot", "Kimi-(?:Agent|SearchBot|User)", "MoonshotBot", "MiniMaxAgent", "YiBot", "AI2Bot",
        // AI search and assistants
        "DuckAssistBot", "YouBot", "PhindBot", "Andibot", "iAskBot", "iaskspider", "kagi-fetcher", "Bravebot",
        "LinerBot", "Liner-User", "LinkupBot", "TavilyBot", "ExaBot", "ExaSearchBot", "ExaUser", "ElevenlabsBot", "KlaviyoAIBot",
        // Task agents and coding tools
        "Manus-User", "AGI Agent", "TwinAgent", "CartAI", "Devin(?=\\/)", "opencode", "qodercli", "Mozilla-Tabstack",
        // Crawl services and dataset builders that feed AI
        "CCBot", "Diffbot", "FirecrawlAgent", "Crawl4AI", "Crawlspace", "Apify(?:Bot|WebsiteContentCrawler)", "Brightbot",
        "CloudflareBrowserRenderingCrawler", "Cloudflare-AutoRAG", "ShapBot", "Shap-User", "Lightpanda",
        "img2dataset", "LAIONDownloader", "ImagesiftBot", "omgili(?:bot)?", "Webzio-Extended", "Timpibot",
        // Smaller AI crawlers and assistants
        "AddSearchBot", "AgentDataBot", "AgentTimes", "aiHitBot", "AIWebIndex", "Anomura", "Aranet-SearchBot", "atlassian-bot",
        "Awario", "bigsur\\.ai", "BixelBot", "BuddyBot", "Channel3Bot", "ClarityBot", "CledaraBot", "Cotoyogi", "CragCrawler",
        "Datenbank Crawler", "Echobot Bot", "EchoboxBot", "ElevenlabsCrawler", "Factset_spyderbot", "FreeSerpAIBot", "FriendlyCrawler",
        "GeistHaus-PageFetcher", "GeneralRetrievalBot", "Haiku-SearchBot", "HarkBot", "HatchFeed", "HenkBot", "ICC-Crawler", "imageSpider",
        "ISSCyberRiskCrawler", "Kangaroo Bot", "KeenableBot", "KunatoCrawler", "laion-huggingface-processor", "Linguee Bot",
        "MyCentralAIScraperBot", "NagetBot", "nbot", "netEstate Imprint Crawler", "newsai", "Panscient", "Payhawk Invoice Fetching Agent",
        "Poggio-Citations", "Poseidon Research Crawler", "QualifiedBot", "Querit(?:-Search)?Bot", "QuillBot", "Reflectionbot",
        "SBIntuitionsBot", "Scrapy", "ScryBot", "SemrushBot-(?:OCOB|SWA)", "Sidetrade indexer bot", "Sofya(?:-User|Bot)",
        "SunriseTranscriptionReach", "Terra ?Cotta", "Thinkbot", "VelenPublicWebCrawler", "WARDBot", "wpbot", "WRTNBot",
        "YandexAdditional(?:Bot)?", "ZanistaBot"
      ];
      const aiMatch = userAgent.match(new RegExp("\\b(?:" + aiAgents.join("|") + ")(?![a-z])", "i"));
      return aiMatch ? "ai-" + aiMatch[0].toLowerCase().replace(/\s+/g, "-").substring(0, 20) : "";
    } catch (e) {
      _satellite.logger.error("S code error in the aiUserAgentMatch function: " + e)
      return "ai-err";
    }
  }

  function detectAutomationFrameworks() {
    try {
      let botPoints = "";
      const nav = window.navigator;
      const userAgent = nav.userAgent || "";
      const uaData = nav.userAgentData;
      const uaPlatform = /Windows NT/.test(userAgent) ? "Windows" : /Macintosh/.test(userAgent) ? "macOS" : "";

      // Names of everything added to window and document, where automation tools leave traces
      const globals = Object.getOwnPropertyNames(window).concat(Object.getOwnPropertyNames(document));
      const hasGlobal = pattern => globals.some(name => pattern.test(name));

      const signals = {
        // Which tool it is
        playwright: () => hasGlobal(/^(__playwright|__pwInitScripts$)/),
        selenium: () => hasGlobal(/^(\$?cdc_|\$chrome_asyncScriptInfo$|__\$webdriverAsyncExecutor$|_*selenium|_Selenium_IDE|calledSelenium$|__(webdriver|driver|fxdriver)_|__webdriverFunc$|__lastWatir)/)
          || ["selenium", "webdriver", "driver"].some(name => document.documentElement.hasAttribute(name)),
        cypress: () => hasGlobal(/^Cypress$/),
        phantom: () => /PhantomJS/i.test(userAgent) || hasGlobal(/^(callPhantom|_phantom|__phantomas)$/),
        nightmare: () => hasGlobal(/^_{0,2}nightmare$/),
        slimer: () => /slimerjs/i.test(userAgent),
        electron: () => /Electron/i.test(userAgent),
        othertool: () => hasGlobal(/^(domAutomation|domAutomationController|awesomium|CefSharp|fmget_targets|emit|spawn)$/),
        // What gives it away
        headless: () => /Headless/i.test(userAgent) || !!uaData?.brands?.some(item => /Headless/i.test(item.brand)),
        webdriver: () => nav.webdriver === true,
        hidden: () => !!Object.getOwnPropertyDescriptor(nav, "webdriver"), // someone overrode the webdriver flag
        platform: () => !!(uaPlatform && uaData?.platform && uaData.platform !== uaPlatform), // user agent names the wrong OS
        nolang: () => nav.languages?.length === 0,
        nowindow: () => document.hasFocus() && !window.outerWidth && !window.outerHeight,
        // Weaker signals: some real visitors match these
        // DevTools is open, or Playwright, Puppeteer or similar is attached:
        // Chrome only formats a logged error's stack while one of them is listening
        devOpen: () => {
          let read = false;
          const original = Error.prepareStackTrace;
          try {
            Error.prepareStackTrace = () => { read = true; return ""; };
            console.debug(new Error());
          } finally {
            Error.prepareStackTrace = original;
          }
          return read;
        },
        nochrome: () => /Chrome\//.test(userAgent) && /Windows NT|Macintosh|X11/.test(userAgent) && !window.chrome,
        // Renderer is read once per page because doPlugins runs on every hit
        softgpu: () => {
          if (s.debugGpu === undefined) {
            const gl = document.createElement("canvas").getContext("webgl");
            const info = gl?.getExtension("WEBGL_debug_renderer_info");
            s.debugGpu = (info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) || "";
          }
          return /SwiftShader|llvmpipe|Mesa OffScreen/i.test(s.debugGpu);
        }
      };
      for (const name in signals) {
        let code = "";
        try {
          if (signals[name]()) code = name;
        } catch (e) {
          code = "err-" + name;
          _satellite.logger.error("S code error in bot check " + name + ": " + e);
        }
        if (code) botPoints += (botPoints && ".") + code;
      }
      return botPoints || "no";
    } catch (e) {
      _satellite.logger.error("S code error in the detectAutomationFrameworks function: " + e)
      return "err-" + (e?.name || "unknown");
    }
  }

  const safePart = (label, getValue) => {
    try {
      return label + String(getValue() || "none").replace(/\|/g, "-");
    } catch (err) {
      _satellite.logger.error("S-code error in debug eVar part " + label, err);
      return label + "err-" + (err?.name || "unknown");
    }
  };

  s.eVarXX = [
    safePart("", () => _satellite.property.name),
    safePart("", () => _satellite.environment.stage.substring(0, 3)),
    safePart("", () => window.location.hostname),
    safePart("", () => _satellite.buildInfo.buildDate.substring(0, 16)),
    safePart("st:", () => [
      document.visibilityState === "hidden" && "hid",
      window.self !== window.top && "ifr",
      !window.digitalData && "nodl"
    ].filter(Boolean).join(".") || "ok"),
    safePart("bot:", () => aiUserAgentMatch() || detectAutomationFrameworks())
  ].join("|");

  try {
    s.linkTrackVars = s.apl(s.linkTrackVars, "eVarXX");
  } catch (err) {
    _satellite.logger.error("S-code error adding debug eVar to linkTrackVars!", err);
    s.eVarXX += "|ltv:err-" + (err?.name || "unknown"); // visible on page views
  }
} catch(err){
  _satellite.logger.error("S-code error: debugging evar", err);
}
