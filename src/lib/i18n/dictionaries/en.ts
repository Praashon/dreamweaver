/**
 * English is the source of truth: its keys define `MessageKey`, and the
 * Nepali dictionary is typed `Record<MessageKey, string>`, so a missing
 * translation is a compile error. `{name}` marks an interpolated value.
 */
export const en = {
  // ── Metadata ────────────────────────────────────────────────
  "meta.title": "Dreamweaver, Understand what your dreams mean",
  "meta.description":
    "Write down a dream and get a clear, plain-English explanation of what it means, why it showed up, and what you can do next.",
  "meta.journal": "Journal",
  "meta.interpret": "Interpret a dream",
  "meta.reading": "Dream reading",
  "meta.settings": "Settings",

  "select.empty": "No options",
  "select.placeholder": "Select...",

  // ── Navigation / chrome ─────────────────────────────────────
  "nav.home": "Home",
  "nav.interpret": "Interpret",
  "nav.journal": "Journal",
  "nav.settings": "Settings",
  "nav.signIn": "Sign in",
  "nav.signOut": "Sign out",
  "nav.accountMenu": "Account menu",
  "nav.toggleMenu": "Toggle menu",
  "theme.toLight": "Switch to light theme",
  "theme.toDark": "Switch to dark theme",
  "lang.switch": "Language",
  "lang.switchTo": "Switch language to {language}",

  "footer.tagline": "Clear answers about your dreams.",
  "footer.copyright":
    "© {year} Dreamweaver. For reflection only, not medical advice.",

  // ── Home ────────────────────────────────────────────────────
  "home.hero.kicker": "A dream journal that explains itself",
  "home.hero.title": "Understand what your dreams are telling you",
  "home.hero.body":
    "Write down a dream in your own words. Dreamweaver returns a clear explanation in plain English: what it means, why it may have shown up, and one small thing you can do next.",
  "home.hero.cta": "Interpret a dream",
  "home.hero.how": "How it works",
  "home.hero.note":
    "Free to try. You bring your own AI key, and your journal stays private.",
  "home.example.label": "Example reading",
  "home.example.title": "Missing a train with no shoes",
  "home.example.body":
    "This dream is usually about time pressure. The missing train points at a deadline that feels out of your control, and the missing shoes point at feeling unprepared.",
  "home.example.calm": "Calm",
  "home.example.detail": "Detail level",
  "home.example.suggestionLabel": "Suggestion",
  "home.example.suggestion":
    "Write down the one deadline that worries you most, and take one small step on it today.",

  "home.what.title": "What Dreamweaver does",
  "home.what.subtitle":
    "Four short answers to the fair questions: what is this, how does it work, who is it for, and when does it help.",
  "home.what.1.title": "What it is",
  "home.what.1.body":
    "Dreamweaver turns your written dream into a clear explanation. You get a short summary, a four part reading, the feelings behind the dream, and one practical suggestion.",
  "home.what.2.title": "How it works",
  "home.what.2.body":
    "You type what you remember. The reading is prepared by the AI provider you connect, such as Gemini, Claude, or OpenRouter. Every dream is saved to your private journal.",
  "home.what.3.title": "Who it is for",
  "home.what.3.body":
    "Anyone curious about their dreams. No accounts with data brokers, no jargon, no fortune telling. If you can describe the dream in a few sentences, you can use Dreamweaver.",
  "home.what.4.title": "When to use it",
  "home.what.4.body":
    "Right after you wake up, or any time a dream keeps coming back. Many people use it once or twice a week to spot patterns over months.",

  "home.steps.title": "Three steps, every time",
  "home.step.1.title": "1. Write the dream",
  "home.step.1.body":
    "Type what you remember in plain words. Places, people, and how you felt.",
  "home.step.2.title": "2. Get the breakdown",
  "home.step.2.body":
    "The reading explains the dream in four short parts, with symbols and feelings listed separately.",
  "home.step.3.title": "3. Keep your journal",
  "home.step.3.body":
    "Every reading is saved. Over time you can see which themes and feelings repeat.",

  "home.value.1.title": "Private by default",
  "home.value.1.body":
    "Dreams are tied to your account. API keys are encrypted, and nothing is shared.",
  "home.value.2.title": "Plain language",
  "home.value.2.body":
    "Short sentences and everyday words. If something needs a term explained, we explain it.",

  "home.cta.title": "Try it with tonight’s dream",
  "home.cta.body":
    "Write a few sentences while the memory is fresh. The reading takes under a minute.",
  "home.cta.button": "Interpret a dream",

  "home.showcase.kicker": "Interactive preview",
  "home.showcase.title": "Two lenses, one quiet space",
  "home.showcase.subtitle":
    "Tap a symbol in the constellation or switch between Svapna Shastra and modern psychology.",
  "home.showcase.tabShastra": "Svapna Shastra",
  "home.showcase.tabGeneral": "General reading",
  "home.showcase.tapSymbol": "Tap a symbol",
  "home.showcase.shastraBadge": "Auspicious motif",
  "home.showcase.generalBadge": "Emotional clarity",
  "home.showcase.shastraMeaning":
    "In classical dream texts, calm waters and rising light point toward clarity, renewal, and steady resolve.",
  "home.showcase.generalMeaning":
    "Modern reading maps the imagery to your waking emotions, highlighting where calm meets transition.",
  "home.showcase.shlokaSource": "Brihadaranyaka Upanishad 4.3.10",
  "home.showcase.shlokaMeaning":
    "In the dream state the mind fashions its own rivers, lamps, and paths from waking memory.",
  "home.showcase.emotionCalm": "Calm",
  "home.showcase.emotionCuriosity": "Curiosity",
  "home.showcase.emotionClarity": "Clarity",
  "home.sym.water.name": "Still Water",
  "home.sym.water.note":
    "Calm, clear water signals emotional settling and honest reflection.",
  "home.sym.moon.name": "Crescent Moon",
  "home.sym.moon.note":
    "A gentle turning point, quiet intuition guiding a new phase.",
  "home.sym.lamp.name": "Clay Lamp",
  "home.sym.lamp.note":
    "Steady awareness cutting through uncertainty and lingering doubt.",
  "home.sym.sky.name": "Open Sky",
  "home.sym.sky.note":
    "Breathing room after pressure, a wider view of what comes next.",
  "home.bento.journalKicker": "Private archive",
  "home.bento.atlasKicker": "Elemental atlas",
  "home.bento.vaultKicker": "Encrypted key vault",
  "home.bento.vaultMeta": "AES-256-GCM",
  "home.bento.entry1": "Lanterns along a monsoon river",
  "home.bento.entry2": "Climbing a silent stone staircase",
  "home.bento.entry3": "White lotus opening at dawn",

  // ── Dashboard ───────────────────────────────────────────────
  "dash.kicker": "Dream journal",
  "dash.welcome": "Welcome back, {name}",
  "dash.fallbackName": "dreamer",
  "dash.empty": "Your journal awaits its first entry.",
  "dash.count.one": "1 dream woven so far.",
  "dash.count.other": "{n} dreams woven so far.",
  "dash.new": "New dream",
  "dash.stat.total": "Dreams woven",
  "dash.stat.favorites": "Favorites",
  "dash.stat.mood": "Avg mood",
  "dash.stat.vividness": "Avg vividness",
  "dash.stat.topTheme": "Top theme",
  "dash.stat.none": "None yet",
  "dash.recent": "Recent dreams",
  "dash.emptyTitle": "No dreams yet",
  "dash.emptyBody": "Tonight could be the first chapter of your journal.",
  "dash.emptyCta": "Interpret your first dream",
  "dash.filter.all": "All",
  "dash.filter.favorites": "Favorites",
  "dash.filter.shastra": "Svapna Shastra",
  "dash.filter.general": "General",
  "dash.searchPlaceholder": "Search dreams, moods, or themes...",
  "dash.recentOnly": "Searching your {n} most recent dreams.",
  "dash.noMatches": "No dreams match your current filter.",

  "danger.title": "Danger zone",
  "danger.body":
    "Deleting all dreams removes every dream and reading from your account. This cannot be undone.",
  "danger.button": "Delete all",
  "danger.dialogTitle": "Delete every dream?",
  "danger.dialogMessage":
    "This permanently removes all dreams and their readings from your journal. There is no way to recover them. Consider exporting or copying any reading you want to keep.",
  "danger.confirm": "Delete everything",
  "danger.deleted": "Deleted {n} dreams.",
  "danger.failed": "Could not delete dreams.",
  "caution.keep": "Keep it",
  "caution.deleting": "Deleting...",

  "card.shastra": "Shastra",
  "card.vivid": "vivid {n}%",
  "card.open": "Open reading",

  // ── New dream page + form ───────────────────────────────────
  "dream.kicker": "New reading",
  "dream.title": "What did you see last night?",
  "dream.body":
    "Recall it slowly: the places, the people, and how you felt. The more you share, the clearer the reading.",
  "dream.engine":
    "Reading with {provider}. Switch engines or add your own key anytime in {settings}.",
  "dream.lensPreviewTitle": "Choose your lens when you submit",

  "form.nameIt": "Name it",
  "form.optional": "(optional)",
  "form.titlePlaceholder": "The flooded city",
  "form.yourDream": "Your dream",
  "form.placeholder": "Last night I dreamed that...",
  "form.example.1":
    "I was flying over a flooded city, and the streetlights were still on under the water.",
  "form.example.2":
    "A white deer kept appearing at the end of every hallway, and left when I got close.",
  "form.example.3":
    "My childhood home had a staircase that went down into warm, glowing water.",
  "form.example.4":
    "I was late for an exam in a school made of glass, and everyone spoke in song.",
  "form.tooShort": "Please write a bit more, at least 20 characters.",
  "form.submit": "Explain this dream",
  "form.preparing": "Preparing your reading... {s}s",
  "form.preparingStatus": "Preparing your reading",
  "form.slowOpenRouter":
    "This is taking longer than usual. Unavailable models are retried automatically.",
  "form.slowOther":
    "The provider is taking longer than usual. The request will stop if it cannot finish.",
  "form.readingBy": "Reading by {provider}",
  "form.ready": "Your reading is ready.",
  "form.timeout":
    "The request took too long. Check your journal before retrying in case the reading was saved.",
  "form.incomplete": "The reading could not be completed.",
  "form.network": "Could not reach the server. Please try again.",

  "lens.title": "How would you like this dream read?",
  "lens.subtitle": "Pick one. You can choose differently every time.",
  "lens.general.title": "General reading",
  "lens.general.body":
    "Psychology and common dream themes. Jungian ideas, research, and everyday sense. No religion involved.",
  "lens.hindu.title": "Hindu / Sanatan Shastra",
  "lens.hindu.body":
    "Svapna shastra from the Vedas, Upanishads, Puranas, and Nirnaya Sindhu. Includes real shlokas with sources and meanings, plus traditional pariharas when relevant.",
  "lens.cancel": "Cancel",

  // ── Reading page ────────────────────────────────────────────
  "reveal.kicker": "Your reading",
  "reveal.mood": "Mood",
  "reveal.detail": "Detail level",
  "reveal.feelings": "Feelings in this dream",
  "reveal.symbols": "What appeared in the dream",
  "reveal.reading": "The reading",
  "reveal.message": "What this may be telling you",
  "reveal.step": "One small step",
  "reveal.shastra": "From the shastra",
  "reveal.themes": "Themes:",
  "reveal.awareness": "{level} awareness",
  "reveal.translating": "Translating this reading into English…",
  "reveal.translateFail": "Could not translate this reading right now. Showing the original.",
  "reveal.translateRetry": "Try again",
  "lucidity.low": "low",
  "lucidity.medium": "medium",
  "lucidity.high": "high",
  "element.air": "Air",
  "element.water": "Water",
  "element.earth": "Earth",
  "element.fire": "Fire",
  "element.celestial": "Sky",
  "element.shadow": "Shadow",
  "theme.flight": "flight",
  "theme.falling": "falling",
  "theme.chase": "chase",
  "theme.water": "water",
  "theme.transformation": "transformation",
  "theme.love": "love",
  "theme.loss": "loss",
  "theme.mystery": "mystery",
  "theme.future": "future",
  "theme.nature": "nature",
  "theme.lucidity": "lucidity",

  "act.favorite": "Favorite",
  "act.favorited": "Favorited",
  "act.copy": "Copy",
  "act.share": "Share",
  "act.delete": "Delete",
  "act.copied": "Dream text copied.",
  "act.clipboardFail": "Could not access the clipboard.",
  "act.shareTitle": "My dream reading",
  "act.linkCopied": "Link copied.",
  "act.linkFail": "Could not copy the link.",
  "act.deleted": "Dream deleted.",
  "act.deleteFail": "Could not delete.",
  "act.favoriteFail": "Could not update favorite",
  "act.dialogTitle": "Delete this dream?",
  "act.dialogMessage":
    "This removes the dream and its full reading from your journal. This cannot be undone.",
  "act.dialogConfirm": "Delete dream",

  // ── Settings ────────────────────────────────────────────────
  "settings.kicker": "Settings",
  "settings.title": "Choose your reading engine",
  "settings.body":
    "Connect Gemini, Claude, or OpenRouter with your own API key. Keys are encrypted before they are stored, and only your account can use them.",
  "settings.active": "Active engine",
  "settings.connected": "Connected",
  "settings.notConfigured": "Not configured",
  "settings.keyOnFile": "Key on file {hint} · encrypted",
  "settings.noKey": "No key yet, get one at {host}",
  "settings.apiKey": "API key",
  "settings.replace": "(replace)",
  "settings.update": "Update",
  "settings.saveKey": "Save key",
  "settings.model": "Model",
  "settings.scanning": "Scanning...",
  "settings.scan": "Scan free models",
  "settings.scanningPlaceholder": "Scanning free models...",
  "settings.pickFree": "Pick a free model",
  "settings.currentGone": "{id} (current, no longer listed)",
  "settings.context": "{name} · {k}k context",
  "settings.stale":
    "Live scan unavailable. Showing a backup list. All options are free.",
  "settings.available":
    "{n} free models are available right now. If one stops working during a reading, Dreamweaver switches to another free model and tells you.",
  "settings.useModel": "Use this model",
  "settings.useEngine": "Use this engine",
  "settings.remove": "Remove key",
  "settings.getKey": "Get a key",
  "settings.footer":
    "Keys are encrypted server-side and decrypted only for your own interpretation requests. A server-wide env key is used if you haven’t added your own.",
  "settings.scanStale":
    "Couldn't reach OpenRouter's catalog, showing a fallback list.",
  "settings.scanFound": "Found {n} free models.",
  "settings.scanFail": "Could not refresh the model list. Please try again.",
  "settings.keyShort": "That key looks too short.",
  "settings.keyLong": "That key looks too long.",
  "settings.saveFail": "Could not save key",
  "settings.saved": "{provider} key saved. It is now your active engine.",
  "settings.removeConfirm": "Remove the {provider} key?",
  "settings.removeFail": "Could not delete key",
  "settings.removed": "Key removed",
  "settings.switchFail": "Could not switch engine",
  "settings.modelSaved": "{provider} model saved.",
  "settings.modelFail": "Could not save the selected model. Please try again.",
  "settings.unknownProvider": "Unknown provider",
  "model.note.fast": "fast & witty",
  "model.note.quickest": "quickest",
  "model.note.deepest": "deepest insight",
  "model.note.balanced": "balanced brilliance",
  "model.note.profound": "profound readings",
  "model.note.speedy": "speedy seer",

  // ── Sign in ─────────────────────────────────────────────────
  "auth.hero.title": "Your dreams, explained in plain language.",
  "auth.hero.body":
    "Sign in to write down what you saw last night and get a clear reading. Every dream is saved to your private journal.",
  "auth.f1.title": "No password to remember",
  "auth.f1.bodyBoth": "Sign in with an email link or a one-time code.",
  "auth.f1.bodyCode": "We email you a one-time code to sign in.",
  "auth.f2.title": "Private by default",
  "auth.f2.body": "Your journal is tied to your account and never shared.",
  "auth.f3.title": "Two ways to read a dream",
  "auth.f3.body": "General psychology, or Hindu shastra with real shlokas.",
  "auth.callbackError": "Sign-in failed ({error}). Please try again.",
  "auth.title": "Sign in",
  "auth.signUpTitle": "Create account",
  "auth.tabSignIn": "Sign in",
  "auth.tabSignUp": "Create account",
  "auth.newHere": "New here? Create an account or sign in to keep your journal.",
  "auth.google": "Continue with Google",
  "auth.orEmail": "or with email",
  "auth.nameLabel": "Name",
  "auth.namePlaceholder": "Your name",
  "auth.emailLabel": "Email address",
  "auth.passwordLabel": "Password",
  "auth.passwordPlaceholder": "At least 8 characters",
  "auth.signInPassword": "Sign in with password",
  "auth.createAccount": "Create account",
  "auth.usePassword": "Use a password instead",
  "auth.nameRequired": "Please enter your name.",
  "auth.passwordShort": "Password must be at least 8 characters.",
  "auth.signInFail": "Could not sign in. Please check your email and password.",
  "auth.signUpFail": "Could not create your account. Please try again.",
  "auth.signUpVerify": "Account created. Please check your email to verify before signing in.",
  "auth.sendLink": "Email me a sign-in link",
  "auth.sendCode": "Email me a sign-in code",
  "auth.hintLink":
    "Open the link in your email to sign in. No password needed.",
  "auth.hintCode":
    "Enter the one-time code from your email to sign in. No password needed.",
  "auth.useCode": "Use a one-time code instead",
  "auth.useLink": "Use a sign-in link instead",
  "auth.checkTitle": "Check your email",
  "auth.checkBody": "Check the inbox and spam folder for {email}.",
  "auth.enterCode": "Enter the code below to sign in.",
  "auth.openLink": "Open the sign-in link in this browser to continue.",
  "auth.codeLabel": "Verification code",
  "auth.verify": "Verify and sign in",
  "auth.resendCode": "Resend the code",
  "auth.resendLink": "Resend the link",
  "auth.sending": "Sending...",
  "auth.differentEmail": "Use a different email",
  "auth.terms":
    "By signing in you agree to use Dreamweaver for reflection only. It is not medical advice. Readings about Hindu shastra are generated with care but may not match every traditional commentary.",
  "auth.invalidEmail": "Please enter a valid email address.",
  "auth.sentLink": "Check your inbox for the sign-in link.",
  "auth.sentCode": "Check your inbox for the code.",
  "auth.sendFail": "Could not send the email. Please try again.",
  "auth.sendFailNetwork":
    "Could not send the email. Please check your connection and try again.",
  "auth.codeShort": "Enter the code from your email.",
  "auth.codeBad": "That code did not work. Please request a new code.",
  "auth.verifyFail": "Could not verify the code. Please try again.",
  "auth.googleFail": "Google sign-in could not start. Please try again.",
  "auth.googleFailNetwork":
    "Google sign-in could not start. Please check your connection and try again.",

  "callback.title": "Sign-in could not be completed",
  "callback.errorSession":
    "We could not check your session. Please try signing in again.",
  "callback.errorMissing":
    "Your sign-in session is missing or expired. Open the link in the same browser where you requested it, and allow cookies for this site.",
  "callback.back": "Back to sign in",

  // ── Server messages ─────────────────────────────────────────
  "err.crossOrigin": "Please submit your dream from this site.",
  "err.session": "Your session expired. Please sign in again.",
  "err.timeout":
    "The reading took too long. Check your journal before retrying in case it finished saving.",
  "err.unknown": "Could not complete or save your reading. Please try again.",
  "err.dreamNotFound": "Dream not found",
  "err.invalidDream": "Invalid dream",
  "err.dreamShort": "Please write a bit more, at least 20 characters.",
  "err.dreamLong": "That is long. Please keep it under 4000 characters.",
  "err.noKey": "No {provider} API key found. Add one in Settings first.",
  "err.noFreeModels":
    "Free models are temporarily unavailable. Please try again in a few minutes or choose another provider in Settings.",
  "err.invalidKey": "{provider} rejected your API key. Update it in Settings.",
  "err.quota":
    "{provider} reports insufficient credits or an account limit. Check your provider account.",
  "err.denied":
    "{provider} denied this request. Check your key permissions and account settings.",
  "err.reason.timeout": "The provider did not finish in time.",
  "err.reason.rateLimited":
    "The free models are rate-limited. Model switching cannot bypass account-wide limits.",
  "err.reason.modelUnavailable": "This model is no longer available.",
  "err.reason.overloaded": "The provider is overloaded right now.",
  "err.reason.incomplete": "The provider could not return a complete reading.",
  "err.tryLater": "{reason} Please try again later or select another provider in Settings.",
  "err.failover":
    "The selected model was unavailable. Your reading was completed by {model}.",

  // ── Error notice (reading failures) ─────────────────────────
  "notice.retry": "Try again",
  "notice.details": "Technical details",
  "notice.switchEngine": "Switch engine",
  "notice.chooseModel": "Choose a model",
  "notice.updateKey": "Update key",
  "notice.openSettings": "Open settings",
  "notice.addKey": "Add a key",
  "notice.openJournal": "Open journal",
  "notice.rate_limited.title": "You've reached the limit for now",
  "notice.rate_limited.body":
    "{provider} caps how many readings an account can request, and yours is used up for the moment. Free plans reset daily. You can wait, or connect a different engine.",
  "notice.overloaded.title": "{provider} is busy right now",
  "notice.overloaded.body":
    "Lots of people are asking at once. This usually passes within a minute, and your dream is still here.",
  "notice.model_unavailable.title": "This model has been retired",
  "notice.model_unavailable.body":
    "{provider} no longer offers the model you selected. Pick a current one in Settings, then try again.",
  "notice.invalid_key.title": "{provider} didn't accept your key",
  "notice.invalid_key.body":
    "The key may be mistyped, expired or revoked. Paste a fresh one in Settings and try again.",
  "notice.access_denied.title": "Access was denied",
  "notice.access_denied.body":
    "Your key is recognised but isn't allowed to do this. Check its permissions or restrictions in your {provider} account.",
  "notice.quota.title": "Out of credits",
  "notice.quota.body":
    "{provider} reports that your account has run out of credits or hit a spending limit. Top up there, or switch to another engine.",
  "notice.no_key.title": "Connect a reading engine",
  "notice.no_key.body":
    "Add an API key for {provider} in Settings, then come back. Your dream is still here.",
  "notice.timeout.title": "That took too long",
  "notice.timeout.body":
    "The reading may still have been saved. Check your journal before trying again.",
  "notice.incomplete.title": "The reading came back unfinished",
  "notice.incomplete.body":
    "Sometimes a model stops mid-thought. A second try usually works, and your dream is still here.",
  "notice.session.title": "Your session expired",
  "notice.session.body": "Please sign in again. Your dream is still here.",
  "notice.invalid_input.title": "A little more, please",
  "notice.network.title": "Can't reach the server",
  "notice.network.body":
    "Check your connection and try again. Your dream is still here.",
  "notice.unknown.title": "Something went wrong",
  "notice.unknown.body": "Please try again in a moment.",
  "form.badResponse": "The server sent an unexpected response.",
  "form.generic": "Something went wrong. Please try again.",

  // ── Fallbacks for incomplete AI output ──────────────────────
  "fallback.emotion": "unsettled",
  "fallback.symbolName": "mystery",
  "fallback.symbolMeaning":
    "Not clear from the dream. Notice when this shows up in your daily life.",
  "fallback.title": "An Untitled Dream",
  "fallback.summary": "This dream points to something on your mind.",
  "fallback.message": "Part of you is asking for attention and rest.",
  "fallback.mood": "balanced",
  "fallback.advice":
    "Write down the first thing you remember when you wake up tomorrow.",
  "fallback.shlokaRelevance": "This verse speaks to the heart of your dream.",
  "fallback.tradition": "Shastra",
  "fallback.scriptureNote":
    "Drawn from svapna shastra as found in the Puranas and Nirnaya Sindhu.",
} as const;

export type MessageKey = keyof typeof en;
