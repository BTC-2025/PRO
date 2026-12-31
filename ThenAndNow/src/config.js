const raw = window.story || {};

export const story = {
  hisName: raw.hisName || "",
  herName: raw.herName || "",
  hisPhotos: Array.isArray(raw.hisPhotos) ? raw.hisPhotos : [],
  herPhotos: Array.isArray(raw.herPhotos) ? raw.herPhotos : [],
  collegeName: raw.collegeName || "",
  collegePhotos: Array.isArray(raw.collegePhotos) ? raw.collegePhotos : [],
  personalMessages:
    Array.isArray(raw.personalMessages) && raw.personalMessages.length
      ? raw.personalMessages
      : [
          "I noticed you before I ever knew how to say hello.",
          "I admired the quiet warmth you carried into every room.",
          "I wanted to talk to you, even about nothing at all.",
          "I wanted to tell you how I felt.",
          "But I never found the courage."
        ],
  confessionLines: Array.isArray(raw.confessionLines) ? raw.confessionLines : [],
  loveLetter: raw.loveLetter || "",
  voiceMessage: raw.voiceMessage || "",
  backgroundMusic: raw.backgroundMusic || "music.mp3",
  proposalQuestion: raw.proposalQuestion || "Would you give us a chance?",
  celebrationMessage:
    raw.celebrationMessage || "All those years of silence... And now, a beautiful beginning.",
  assets: {
    introVideo: raw.assets?.introVideo || "",
    worldTransitionVideo: raw.assets?.worldTransitionVideo || "",
    models: raw.assets?.models || {},
    dracoPath: raw.assets?.dracoPath || ""
  }
};

export const device = {
  reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
  get isPortrait() {
    return innerWidth / Math.max(1, innerHeight) < 0.85;
  },
  get isMobile() {
    return innerWidth <= 768 || matchMedia("(pointer: coarse)").matches;
  }
};

