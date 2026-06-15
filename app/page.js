"use client";

import { useState, useEffect } from "react";
import { 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  BookOpen, 
  Loader2, 
  AlertCircle,
  Settings,
  X,
  Sun,
  Moon,
  History,
  Trash2
} from "lucide-react";

// Native IndexedDB Helpers for local storage
const DB_NAME = "VisualNovelDB";
const DB_VERSION = 1;
const STORE_NAME = "stories";

function initDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not supported"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
  });
}

function saveStory(id, title, story, images) {
  return initDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const data = {
        id,
        title,
        story,
        images,
        timestamp: Date.now()
      };
      const request = store.put(data);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

function getStories() {
  return initDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => {
        const sorted = request.result.sort((a, b) => b.timestamp - a.timestamp);
        resolve(sorted);
      };
      request.onerror = () => reject(request.error);
    });
  });
}

function deleteStory(id) {
  return initDB().then((db) => {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

// 多语言静态翻译字典
const TRANSLATIONS = {
  zh: {
    settingsBtn: "配置面板 (Settings)",
    errorTitle: "系统操作遇到阻碍：",
    errorTip: "请点击右上角 **“配置面板”** 按钮检查密钥和提示词设置。",
    inputTitle: "故事主题 (输入您的灵感)",
    presetsTitle: "开启现成的场景故事：",
    loadingTitle: "画笔渲染中...",
    loadingTip: "小贴士：正在从云端合成物语，请耐心等候...",
    currentStory: "当前故事",
    recreateStory: "重塑故事篇章",
    prevScene: "上一幕",
    nextScene: "下一幕",
    replayStory: "重新创作",
    touchGuidance: "轻触画面推进",
    modalTitle: "🔮 魔导核心配置面板",
    modalTabApi: "API 密钥配置",
    modalTabStyle: "外观与生图提示词",
    apiKeyGemini: "GEMINI API KEY",
    apiKeyDeepseek: "DEEPSEEK API KEY",
    apiKeyMinimax: "MINIMAX API KEY",
    apiKeyGeminiPlaceholder: "AIzaSy... (若使用 DeepSeek 可留空)",
    apiKeyDeepseekPlaceholder: "sk-... (用作 Gemini 的备份/替代密钥)",
    apiKeyMinimaxPlaceholder: "mm-... (用于原画插图绘制，必填)",
    apiTip: "💡 **双大模型通道**：剧本生成优先使用 Gemini。如果没有填入 Gemini Key，系统将自动使用 DeepSeek 引擎写故事，大幅降低国内用户的体验门槛。",
    styleThemeSelect: "🎯 视觉皮肤一键切换 (即时生效)",
    styleThemeAutoSync: "切换皮肤时自动套用推荐文案与 Prompt 模板",
    styleTitleLabel: "工坊主标题",
    styleSubtitleLabel: "工坊副标题",
    stylePlaceholderLabel: "输入框占位符 (Placeholder)",
    styleBtnTextLabel: "生成按钮文字",
    styleLoadingTextLabel: "AI 故事加载语",
    styleStylePrefixLabel: "MiniMax 生图风格前缀",
    resetBtn: "恢复当前皮肤预设",
    cancel: "取消",
    save: "保存配置",
    chapterText: "章节",
    noKeysError: "未检测到有效的 LLM API 密钥。请点击右上角齿轮配置您的 Gemini API Key 或 DeepSeek API Key。",
    storyError: "故事大纲生成失败",
    minimaxError: "生图失败，在墨水中迷失",
    storyEmptyError: "故事绘卷展开异常，未包含有效的剧本场景",
    footerText: "AI 视觉小说生成器 &copy; 2026. 主题: ",
    // 历史馆字段
    historyBtn: "历史馆",
    historyTitle: "📜 历史创作馆",
    emptyHistory: "您还没有创作过任何小说，快去首页构思一个吧！",
    deleteBtn: "删除",
    loadBtn: "载入此剧本",
    historyTip: "💡 提示：所有历史故事和插画均保存在您本地的浏览器数据库（IndexedDB）中，清除浏览器缓存可能会导致数据丢失。"
  },
  en: {
    settingsBtn: "Settings",
    errorTitle: "System operation encountered obstacles:",
    errorTip: "Please click the **\"Settings\"** button in the top right corner to check your API keys and prompt configurations.",
    inputTitle: "Story Theme (Enter your inspiration)",
    presetsTitle: "Quick Start Presets:",
    loadingTitle: "Canvas Rendering...",
    loadingTip: "Tip: Compiling story from the cloud, please wait patiently...",
    currentStory: "Current Story",
    recreateStory: "Rebuild Story",
    prevScene: "Prev Scene",
    nextScene: "Next Scene",
    replayStory: "Create Again",
    touchGuidance: "Tap canvas to proceed",
    modalTitle: "🔮 Grimoire Core Configuration Panel",
    modalTabApi: "API Key Config",
    modalTabStyle: "Aesthetics & Prompt Template",
    apiKeyGemini: "GEMINI API KEY",
    apiKeyDeepseek: "DEEPSEEK API KEY",
    apiKeyMinimax: "MINIMAX API KEY",
    apiKeyGeminiPlaceholder: "AIzaSy... (leave empty if using DeepSeek)",
    apiKeyDeepseekPlaceholder: "sk-... (backup/fallback key for Gemini)",
    apiKeyMinimaxPlaceholder: "mm-... (required for illustration generation)",
    apiTip: "💡 **Dual LLM Channel**: Gemini has priority. If no Gemini Key is provided, DeepSeek V3 will automatically write the script, ensuring seamless access.",
    styleThemeSelect: "🎯 Visual Theme (Instant Effect)",
    styleThemeAutoSync: "Auto-apply presets & prompt templates when changing theme",
    styleTitleLabel: "Workshop Main Title",
    styleSubtitleLabel: "Workshop Subtitle",
    stylePlaceholderLabel: "Textarea Placeholder",
    styleBtnTextLabel: "Generate Button Text",
    styleLoadingTextLabel: "AI Story Loading Text",
    styleStylePrefixLabel: "MiniMax Image Style Prefix",
    resetBtn: "Restore Theme Presets",
    cancel: "Cancel",
    save: "Save Config",
    chapterText: "Scene",
    noKeysError: "No valid LLM API key detected. Click Settings in the top right to configure your Gemini or DeepSeek key.",
    storyError: "Failed to generate story script",
    minimaxError: "Illustration generation failed, lost in ink",
    storyEmptyError: "Story outline empty, no valid scenes generated",
    footerText: "AI VISUAL NOVEL MAKER &copy; 2026. THEME: ",
    // 历史馆字段
    historyBtn: "Archives",
    historyTitle: "📜 History Archives",
    emptyHistory: "You haven't created any novels yet. Go to the homepage and write one!",
    deleteBtn: "Delete",
    loadBtn: "Load Script",
    historyTip: "💡 Note: All history stories and illustrations are saved in your local browser database (IndexedDB). Clearing browser cache may delete them."
  }
};

// 中英文的场景推荐主题
const PRESET_PROMPTS = {
  zh: [
    "迷雾森林中失落的时间沙漏",
    "炼金术士在满月之夜的最后一次实验",
    "古老图书馆深处会说话的魔法书",
    "羊皮纸上渐渐浮现的历史真相"
  ],
  en: [
    "The lost hourglass in the misty forest",
    "The alchemist's final experiment on a full moon night",
    "A talking magic book deep in the ancient library",
    "Historical truth gradually emerging on yellowed parchment"
  ]
};

// 4组共8套高级视觉主题配置 (包含白天/黑夜配对)
const THEMES = {
  hogwarts: {
    id: "hogwarts",
    mode: "dark",
    pair: "hogwarts_light",
    name: "📜 古典魔法书 · 黑夜 (Hogwarts)",
    font: "Georgia, Cambria, 'Times New Roman', Times, serif",
    bgStart: "hsla(145, 24%, 6%, 1)",
    bgMid: "hsla(38, 45%, 15%, 0.15)",
    bgEnd: "hsla(155, 30%, 10%, 0.12)",
    panelBg: "rgba(8, 14, 11, 0.85)",
    panelBorder: "rgba(217, 119, 6, 0.15)",
    glowColor: "rgba(217, 119, 6, 0.25)",
    accentColor: "#d97706", // 古铜金
    textColor: "#f4f1e6",   // 羊皮纸浅白
    buttonBg: "linear-gradient(to right, #b45309, #d97706)", // 琥珀金渐变
    presetsZH: {
      title: "中古魔法物语工坊",
      subtitle: "谱写古老卷轴的开篇，AI 执笔写下分镜，MiniMax 墨水绘出史诗插图",
      promptPlaceholder: "例如：一位年轻的魔法学徒无意间在阁楼找到一盏古老的油灯，当他点燃时，灯芯里飘出了泛黄的羊皮纸记忆...",
      buttonText: "注入魔力 · 翻开卷轴",
      loadingStoryText: "正在翻阅命运之书，构思 3 幕史诗剧本...",
      imageStylePrefix: "anime style, beautiful digital illustration, highly detailed, masterpieces"
    },
    presetsEN: {
      title: "Grimoire Magic Workshop",
      subtitle: "Script the opening of ancient scrolls, AI writes the storyboard, MiniMax paints epic illustrations.",
      promptPlaceholder: "e.g., A young magic apprentice accidentally finds an ancient oil lamp in the attic. When he lights it, yellowed parchment memories float from the wick...",
      buttonText: "Infuse Magic · Unroll Scroll",
      loadingStoryText: "Flipping through the Book of Fate, drafting a 3-act epic script...",
      imageStylePrefix: "anime style, beautiful digital illustration, highly detailed, masterpieces"
    }
  },
  hogwarts_light: {
    id: "hogwarts_light",
    mode: "light",
    pair: "hogwarts",
    name: "📜 魔法羊皮纸 · 白天 (Hogwarts Light)",
    font: "Georgia, Cambria, 'Times New Roman', Times, serif",
    bgStart: "#fbf9f3",
    bgMid: "rgba(217, 119, 6, 0.05)",
    bgEnd: "rgba(180, 83, 9, 0.03)",
    panelBg: "rgba(247, 243, 230, 0.85)",
    panelBorder: "rgba(180, 83, 9, 0.2)",
    glowColor: "rgba(180, 83, 9, 0.15)",
    accentColor: "#b45309",
    textColor: "#3c2f1f", // 深褐字
    buttonBg: "linear-gradient(to right, #854d0e, #b45309)",
    presetsZH: {
      title: "中古魔法物语工坊",
      subtitle: "谱写古老卷轴的开篇，AI 执笔写下分镜，MiniMax 墨水绘出史诗插图",
      promptPlaceholder: "例如：一位年轻的魔法学徒无意间在阁楼找到一盏古老的油灯，当他点燃时，灯芯里飘出了泛黄的羊皮纸记忆...",
      buttonText: "注入魔力 · 翻开卷轴",
      loadingStoryText: "正在翻阅命运之书，构思 3 幕史诗剧本...",
      imageStylePrefix: "anime style, beautiful digital illustration, highly detailed, masterpieces"
    },
    presetsEN: {
      title: "Grimoire Magic Workshop",
      subtitle: "Script the opening of ancient scrolls, AI writes the storyboard, MiniMax paints epic illustrations.",
      promptPlaceholder: "e.g., A young magic apprentice accidentally finds an ancient oil lamp in the attic. When he lights it, yellowed parchment memories float from the wick...",
      buttonText: "Infuse Magic · Unroll Scroll",
      loadingStoryText: "Flipping through the Book of Fate, drafting a 3-act epic script...",
      imageStylePrefix: "anime style, beautiful digital illustration, highly detailed, masterpieces"
    }
  },
  cyberpunk: {
    id: "cyberpunk",
    mode: "dark",
    pair: "cyberpunk_light",
    name: "🌌 赛博霓虹 · 黑夜 (Cyberpunk)",
    font: "ui-sans-serif, system-ui, -apple-system, sans-serif",
    bgStart: "hsla(260, 30%, 4%, 1)",
    bgMid: "hsla(320, 40%, 8%, 0.2)",
    bgEnd: "hsla(190, 45%, 6%, 0.15)",
    panelBg: "rgba(7, 8, 15, 0.85)",
    panelBorder: "rgba(6, 182, 212, 0.2)", // 霓虹青边框
    glowColor: "rgba(6, 182, 212, 0.35)",  // 青色发光
    accentColor: "#06b6d4", // 霓虹青
    textColor: "#e2e8f0",   // 浅白
    buttonBg: "linear-gradient(to right, #0891b2, #06b6d4)", // 霓虹青渐变
    presetsZH: {
      title: "赛博霓虹探案馆",
      subtitle: "解锁霓虹雨夜下的城市秘密，AI 破译蛛丝马迹，MiniMax 绘制绝密电子档案",
      promptPlaceholder: "例如：一位身穿黑风衣的侦探在潮湿多雨的深夜小巷中前行，路旁的霓虹招牌闪烁，他终于找到了那个神秘的黑色提箱...",
      buttonText: "解密协议 · 唤醒档案",
      loadingStoryText: "正在解密安全协议，载入 3 幕电子剧本...",
      imageStylePrefix: "cyberpunk style, retro neon lights, futuristic city rain, unreal engine 5 render, highly detailed, masterpieces"
    },
    presetsEN: {
      title: "Neon Cyber Detective Agency",
      subtitle: "Unravel city secrets under the neon rain, AI decodes clues, MiniMax paints top-secret digital archives.",
      promptPlaceholder: "e.g., A detective in a dark trench coat walks through a damp, rainy alley at night. Neon signs flicker as he finally locates the mysterious black briefcase...",
      buttonText: "Decrypt Protocol · Wake Archive",
      loadingStoryText: "Decrypting security protocols, loading a 3-act cyber script...",
      imageStylePrefix: "cyberpunk style, retro neon lights, futuristic city rain, unreal engine 5 render, highly detailed, masterpieces"
    }
  },
  cyberpunk_light: {
    id: "cyberpunk_light",
    mode: "light",
    pair: "cyberpunk",
    name: "⚡ 赛博白昼 · 白天 (Cyberpunk Light)",
    font: "ui-sans-serif, system-ui, -apple-system, sans-serif",
    bgStart: "#f1f5f9", // 金属银白
    bgMid: "rgba(6, 182, 212, 0.05)",
    bgEnd: "rgba(236, 72, 153, 0.04)",
    panelBg: "rgba(255, 255, 255, 0.85)",
    panelBorder: "rgba(6, 182, 212, 0.25)",
    glowColor: "rgba(6, 182, 212, 0.15)",
    accentColor: "#0891b2",
    textColor: "#0f172a",
    buttonBg: "linear-gradient(to right, #0891b2, #ec4899)",
    presetsZH: {
      title: "赛博霓虹探案馆",
      subtitle: "解锁霓虹雨夜下的城市秘密，AI 破译蛛丝马迹，MiniMax 绘制绝密电子档案",
      promptPlaceholder: "例如：一位身穿黑风衣的侦探在潮湿多雨的深夜小巷中前行，路旁的霓虹招牌闪烁，他终于找到了那个神秘的黑色提箱...",
      buttonText: "解密协议 · 唤醒档案",
      loadingStoryText: "正在解密安全协议，载入 3 幕电子剧本...",
      imageStylePrefix: "cyberpunk style, retro neon lights, futuristic city rain, unreal engine 5 render, highly detailed, masterpieces"
    },
    presetsEN: {
      title: "Neon Cyber Detective Agency",
      subtitle: "Unravel city secrets under the neon rain, AI decodes clues, MiniMax paints top-secret digital archives.",
      promptPlaceholder: "e.g., A detective in a dark trench coat walks through a damp, rainy alley at night. Neon signs flicker as he finally locates the mysterious black briefcase...",
      buttonText: "Decrypt Protocol · Wake Archive",
      loadingStoryText: "Decrypting security protocols, loading a 3-act cyber script...",
      imageStylePrefix: "cyberpunk style, retro neon lights, futuristic city rain, unreal engine 5 render, highly detailed, masterpieces"
    }
  },
  shinkai: {
    id: "shinkai",
    mode: "dark",
    pair: "shinkai_light",
    name: "🌅 晚霞暖金 · 黑夜 (Shinkai)",
    font: "ui-sans-serif, system-ui, -apple-system, sans-serif",
    bgStart: "hsla(220, 25%, 8%, 1)",
    bgMid: "hsla(340, 30%, 15%, 0.2)",
    bgEnd: "hsla(15, 40%, 10%, 0.15)",
    panelBg: "rgba(11, 15, 25, 0.85)",
    panelBorder: "rgba(244, 63, 94, 0.15)",
    glowColor: "rgba(244, 63, 94, 0.25)",
    accentColor: "#f43f5e",
    textColor: "#f8fafc",
    buttonBg: "linear-gradient(to right, #e11d48, #f43f5e)",
    presetsZH: {
      title: "晚霞暖金物语",
      subtitle: "记录这个夏天最温柔的落日，AI 提炼青春物语，MiniMax 晕染新海诚风格原画",
      promptPlaceholder: "例如：在夏日黄昏的铁轨旁，两名高中生相对而立，头顶是如火般燃烧的晚霞，云朵层层叠叠，电线杆伫立在天际线...",
      buttonText: "记录夕阳 · 展开回忆",
      loadingStoryText: "正在铺垫夕阳碎片，冲洗 3 幕底片回忆...",
      imageStylePrefix: "shinkai makoto style, warm golden hour sun, highly detailed anime sky, beautiful lighting, cinematic masterpiece"
    },
    presetsEN: {
      title: "Sunset Golden Hour Tales",
      subtitle: "Record the gentlest sunset of this summer, AI distills youth tales, MiniMax renders Shinkai-style master illustrations.",
      promptPlaceholder: "e.g., Two high school students stand opposite each other by the railway tracks at sunset. The sky is burning like fire, clouds layered, utility poles standing on the horizon...",
      buttonText: "Record Sunset · Unfold Memory",
      loadingStoryText: "Layering sunset shards, developing 3-act film memories...",
      imageStylePrefix: "shinkai makoto style, warm golden hour sun, highly detailed anime sky, beautiful lighting, cinematic masterpiece"
    }
  },
  shinkai_light: {
    id: "shinkai_light",
    mode: "light",
    pair: "shinkai",
    name: "☀️ 新海晴空 · 白天 (Shinkai Light)",
    font: "ui-sans-serif, system-ui, -apple-system, sans-serif",
    bgStart: "#eef2ff", // 晴空蓝白
    bgMid: "rgba(99, 102, 241, 0.06)",
    bgEnd: "rgba(244, 63, 94, 0.04)",
    panelBg: "rgba(255, 255, 255, 0.85)",
    panelBorder: "rgba(99, 102, 241, 0.2)",
    glowColor: "rgba(99, 102, 241, 0.15)",
    accentColor: "#4f46e5", // 晴空蓝靛
    textColor: "#1e1b4b",
    buttonBg: "linear-gradient(to right, #4f46e5, #f43f5e)",
    presetsZH: {
      title: "晚霞暖金物语",
      subtitle: "记录这个夏天最温柔的落日，AI 提炼青春物语，MiniMax 晕染新海诚风格原画",
      promptPlaceholder: "例如：在夏日黄昏的铁轨旁，两名高中生相对而立，头顶是如火般燃烧的晚霞，云朵层层叠叠，电线杆伫立在天际线...",
      buttonText: "记录夕阳 · 展开回忆",
      loadingStoryText: "正在铺垫夕阳碎片，冲洗 3 幕底片回忆...",
      imageStylePrefix: "shinkai makoto style, warm golden hour sun, highly detailed anime sky, beautiful lighting, cinematic masterpiece"
    },
    presetsEN: {
      title: "Sunset Golden Hour Tales",
      subtitle: "Record the gentlest sunset of this summer, AI distills youth tales, MiniMax renders Shinkai-style master illustrations.",
      promptPlaceholder: "e.g., Two high school students stand opposite each other by the railway tracks at sunset. The sky is burning like fire, clouds layered, utility poles standing on the horizon...",
      buttonText: "Record Sunset · Unfold Memory",
      loadingStoryText: "Layering sunset shards, developing 3-act film memories...",
      imageStylePrefix: "shinkai makoto style, warm golden hour sun, highly detailed anime sky, beautiful lighting, cinematic masterpiece"
    }
  },
  google: {
    id: "google",
    mode: "light",
    pair: "google_dark",
    name: "🎨 谷歌彩虹 · 白天 (Google Light)",
    font: "ui-sans-serif, system-ui, -apple-system, sans-serif",
    bgStart: "#ffffff",
    bgMid: "rgba(66, 133, 244, 0.05)",
    bgEnd: "rgba(234, 67, 53, 0.04)",
    panelBg: "rgba(255, 255, 255, 0.85)",
    panelBorder: "rgba(66, 133, 244, 0.15)",
    glowColor: "rgba(66, 133, 244, 0.25)",
    accentColor: "#4285f4",
    textColor: "#1f2937",
    buttonBg: "linear-gradient(to right, #4285f4, #ea4335, #fbbc05, #34a853)",
    presetsZH: {
      title: "谷歌创意彩虹工坊",
      subtitle: "以极简的设计碰撞无限的灵感，AI 倾听您的心声，MiniMax 自动晕染出斑斓的主题插画",
      promptPlaceholder: "例如：在充满阳光的创意工作室内，一张白色的极简办公桌上摆放着绿色小植物和五彩缤纷的彩色铅笔，窗外是湛蓝的天空与飘浮的彩云...",
      buttonText: "启动创意 · 绘制彩虹",
      loadingStoryText: "正在收集七彩光芒，渲染 3 幕创意物语...",
      imageStylePrefix: "light minimal style, vector illustration, flat design, bright lighting, colorful google palette, masterpieces"
    },
    presetsEN: {
      title: "Google Creative Rainbow Canvas",
      subtitle: "Collide infinite inspiration with minimalist design, AI listens to your voice, MiniMax blends colorful theme illustrations.",
      promptPlaceholder: "e.g., In a bright creative studio, a minimalist white desk holds green plants and colorful pencils, with clear blue sky and floating clouds outside the window...",
      buttonText: "Start Innovation · Draw Rainbow",
      loadingStoryText: "Collecting rainbow lights, rendering 3-act creative story...",
      imageStylePrefix: "light minimal style, vector illustration, flat design, bright lighting, colorful google palette, masterpieces"
    }
  },
  google_dark: {
    id: "google_dark",
    mode: "dark",
    pair: "google",
    name: "🎨 谷歌暗夜 · 黑夜 (Google Dark)",
    font: "ui-sans-serif, system-ui, -apple-system, sans-serif",
    bgStart: "#0f0f11",
    bgMid: "rgba(66, 133, 244, 0.08)",
    bgEnd: "rgba(234, 67, 53, 0.06)",
    panelBg: "rgba(20, 20, 23, 0.85)",
    panelBorder: "rgba(66, 133, 244, 0.2)",
    glowColor: "rgba(66, 133, 244, 0.3)",
    accentColor: "#669df6",
    textColor: "#f1f3f4",
    buttonBg: "linear-gradient(to right, #4285f4, #ea4335, #fbbc05, #34a853)",
    presetsZH: {
      title: "谷歌创意彩虹工坊",
      subtitle: "以极简的设计碰撞无限的灵感，AI 倾听您的心声，MiniMax 自动晕染出斑斓的主题插画",
      promptPlaceholder: "例如：在充满阳光的创意工作室内，一张白色的极简办公桌上摆放着绿色小植物和五彩缤纷的彩色铅笔，窗外是湛蓝的天空与飘浮的彩云...",
      buttonText: "启动创意 · 绘制彩虹",
      loadingStoryText: "正在收集七彩光芒，渲染 3 幕创意物语...",
      imageStylePrefix: "light minimal style, vector illustration, flat design, bright lighting, colorful google palette, masterpieces"
    },
    presetsEN: {
      title: "Google Creative Rainbow Canvas",
      subtitle: "Collide infinite inspiration with minimalist design, AI listens to your voice, MiniMax blends colorful theme illustrations.",
      promptPlaceholder: "e.g., In a bright creative studio, a minimalist white desk holds green plants and colorful pencils, with clear blue sky and floating clouds outside the window...",
      buttonText: "Start Innovation · Draw Rainbow",
      loadingStoryText: "Collecting rainbow lights, rendering 3-act creative story...",
      imageStylePrefix: "light minimal style, vector illustration, flat design, bright lighting, colorful google palette, masterpieces"
    }
  }
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [error, setError] = useState(null);
  const [story, setStory] = useState(null);
  const [images, setImages] = useState([]);
  const [currentScene, setCurrentScene] = useState(0);

  // API 密钥状态
  const [geminiKey, setGeminiKey] = useState("");
  const [minimaxKey, setMinimaxKey] = useState("");
  const [deepseekKey, setDeepseekKey] = useState("");
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [minimaxKeyInput, setMinimaxKeyInput] = useState("");
  const [deepseekKeyInput, setDeepseekKeyInput] = useState("");

  // 多语言与主题状态
  const [language, setLanguage] = useState("zh");
  const [activeTheme, setActiveTheme] = useState("hogwarts");
  const [themeInput, setThemeInput] = useState("hogwarts");
  const [config, setConfig] = useState(THEMES.hogwarts.presetsZH);
  
  // 自定义文案输入状态
  const [titleInput, setTitleInput] = useState("");
  const [subtitleInput, setSubtitleInput] = useState("");
  const [placeholderInput, setPlaceholderInput] = useState("");
  const [buttonTextInput, setButtonTextInput] = useState("");
  const [loadingInput, setLoadingInput] = useState("");
  const [stylePrefixInput, setStylePrefixInput] = useState("");
  
  // 切换主题时是否同步应用推荐文案的开关
  const [syncPresets, setSyncPresets] = useState(true);

  // 弹窗状态与 Tab 切换
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("api");

  // 历史存档库状态
  const [historyList, setHistoryList] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // 初始化从本地存储中加载状态
  useEffect(() => {
    if (typeof window !== "undefined") {
      // 1. 读取 API 密钥
      const savedGemini = localStorage.getItem("gemini_api_key") || "";
      const savedMinimax = localStorage.getItem("minimax_api_key") || "";
      const savedDeepseek = localStorage.getItem("deepseek_api_key") || "";
      setGeminiKey(savedGemini);
      setMinimaxKey(savedMinimax);
      setDeepseekKey(savedDeepseek);
      setGeminiKeyInput(savedGemini);
      setMinimaxKeyInput(savedMinimax);
      setDeepseekKeyInput(savedDeepseek);

      // 2. 读取多语言设置
      const savedLang = localStorage.getItem("app_language") || "zh";
      setLanguage(savedLang);

      // 3. 读取当前选中的主题
      const savedTheme = localStorage.getItem("active_theme") || "hogwarts";
      const targetTheme = THEMES[savedTheme] ? savedTheme : "hogwarts";
      setActiveTheme(targetTheme);
      setThemeInput(targetTheme);

      // 4. 读取界面与 Prompt 自定义配置
      const savedConfigStr = localStorage.getItem("novel_config");
      const defaultPresets = savedLang === "en" ? THEMES[targetTheme].presetsEN : THEMES[targetTheme].presetsZH;
      let activeConfig = defaultPresets;
      if (savedConfigStr) {
        try {
          activeConfig = JSON.parse(savedConfigStr);
        } catch (e) {
          console.error("解析配置失败，使用默认配置:", e);
        }
      }
      setConfig(activeConfig);
      
      // 初始化配置输入框
      setTitleInput(activeConfig.title);
      setSubtitleInput(activeConfig.subtitle);
      setPlaceholderInput(activeConfig.promptPlaceholder);
      setButtonTextInput(activeConfig.buttonText);
      setLoadingInput(activeConfig.loadingStoryText);
      setStylePrefixInput(activeConfig.imageStylePrefix);

      // 5. 从 IndexedDB 恢复上一次的故事并载入历史列表
      getStories().then((list) => {
        setHistoryList(list);
        if (list.length > 0) {
          setStory(list[0].story);
          setImages(list[0].images);
        }
      }).catch((err) => {
        console.error("加载 IndexedDB 失败:", err);
      });
    }
  }, []);

  // 快捷语言切换方法
  const toggleLanguage = () => {
    const targetLang = language === "zh" ? "en" : "zh";
    setLanguage(targetLang);
    localStorage.setItem("app_language", targetLang);

    if (syncPresets) {
      const targetThemePresets = targetLang === "en" ? THEMES[activeTheme].presetsEN : THEMES[activeTheme].presetsZH;
      setConfig(targetThemePresets);
      localStorage.setItem("novel_config", JSON.stringify(targetThemePresets));

      setTitleInput(targetThemePresets.title);
      setSubtitleInput(targetThemePresets.subtitle);
      setPlaceholderInput(targetThemePresets.promptPlaceholder);
      setButtonTextInput(targetThemePresets.buttonText);
      setLoadingInput(targetThemePresets.loadingStoryText);
      setStylePrefixInput(targetThemePresets.imageStylePrefix);
    }
  };

  // 一键白天/黑夜模式快捷切换
  const toggleDayNight = () => {
    const currentThemeData = THEMES[activeTheme];
    const pairedThemeId = currentThemeData.pair;
    if (pairedThemeId && THEMES[pairedThemeId]) {
      setActiveTheme(pairedThemeId);
      setThemeInput(pairedThemeId);
      localStorage.setItem("active_theme", pairedThemeId);

      if (syncPresets) {
        const targetPresets = language === "en" ? THEMES[pairedThemeId].presetsEN : THEMES[pairedThemeId].presetsZH;
        setConfig(targetPresets);
        localStorage.setItem("novel_config", JSON.stringify(targetPresets));

        setTitleInput(targetPresets.title);
        setSubtitleInput(targetPresets.subtitle);
        setPlaceholderInput(targetPresets.promptPlaceholder);
        setButtonTextInput(targetPresets.buttonText);
        setLoadingInput(targetPresets.loadingStoryText);
        setStylePrefixInput(targetPresets.imageStylePrefix);
      }
    }
  };

  // 监听主题下拉菜单的变更
  const handleThemeInputChange = (newThemeId) => {
    setThemeInput(newThemeId);
    if (syncPresets) {
      const targetThemePresets = language === "en" ? THEMES[newThemeId].presetsEN : THEMES[newThemeId].presetsZH;
      setTitleInput(targetThemePresets.title);
      setSubtitleInput(targetThemePresets.subtitle);
      setPlaceholderInput(targetThemePresets.promptPlaceholder);
      setButtonTextInput(targetThemePresets.buttonText);
      setLoadingInput(targetThemePresets.loadingStoryText);
      setStylePrefixInput(targetThemePresets.imageStylePrefix);
    }
  };

  // 保存所有配置
  const saveAllSettings = () => {
    localStorage.setItem("gemini_api_key", geminiKeyInput.trim());
    localStorage.setItem("minimax_api_key", minimaxKeyInput.trim());
    localStorage.setItem("deepseek_api_key", deepseekKeyInput.trim());
    setGeminiKey(geminiKeyInput.trim());
    setMinimaxKey(minimaxKeyInput.trim());
    setDeepseekKey(deepseekKeyInput.trim());

    localStorage.setItem("active_theme", themeInput);
    setActiveTheme(themeInput);

    const defaultPresets = language === "en" ? THEMES[themeInput].presetsEN : THEMES[themeInput].presetsZH;
    const newConfig = {
      title: titleInput.trim() || defaultPresets.title,
      subtitle: subtitleInput.trim() || defaultPresets.subtitle,
      promptPlaceholder: placeholderInput.trim() || defaultPresets.promptPlaceholder,
      buttonText: buttonTextInput.trim() || defaultPresets.buttonText,
      loadingStoryText: loadingInput.trim() || defaultPresets.loadingStoryText,
      imageStylePrefix: stylePrefixInput.trim() || defaultPresets.imageStylePrefix
    };
    localStorage.setItem("novel_config", JSON.stringify(newConfig));
    setConfig(newConfig);

    setIsSettingsOpen(false);
  };

  // 恢复默认配置
  const handleResetConfig = () => {
    const defaultPresets = language === "en" ? THEMES[themeInput].presetsEN : THEMES[themeInput].presetsZH;
    setTitleInput(defaultPresets.title);
    setSubtitleInput(defaultPresets.subtitle);
    setPlaceholderInput(defaultPresets.promptPlaceholder);
    setButtonTextInput(defaultPresets.buttonText);
    setLoadingInput(defaultPresets.loadingStoryText);
    setStylePrefixInput(defaultPresets.imageStylePrefix);
  };

  // 核心生成链路
  const handleGenerate = async (selectedPrompt) => {
    const activePrompt = selectedPrompt || prompt;
    if (!activePrompt.trim()) return;

    setLoading(true);
    setError(null);
    setStory(null);
    setImages([]);
    setCurrentScene(0);

    const t = TRANSLATIONS[language];

    try {
      // 步骤 1：大模型生成故事 (带上 language 参数)
      setLoadingStep(config.loadingStoryText);
      const storyRes = await fetch("/api/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: activePrompt,
          geminiApiKey: geminiKey,
          deepseekApiKey: deepseekKey,
          language: language
        }),
      });

      if (!storyRes.ok) {
        const err = await storyRes.json();
        throw new Error(err.error || t.storyError);
      }

      const storyData = await storyRes.json();
      
      if (!storyData.scenes || storyData.scenes.length === 0) {
        throw new Error(t.storyEmptyError);
      }

      const tempImages = [];

      // 步骤 2-4：依次调用 MiniMax 生成场景配图
      for (let i = 0; i < storyData.scenes.length; i++) {
        const sceneNum = i + 1;
        setLoadingStep(
          language === "en" 
            ? `MiniMax is sketching scene ${sceneNum} illustration...` 
            : `正在用 MiniMax 魔法笔墨，描绘第 ${sceneNum} 幕插画...`
        );
        
        const imgRes = await fetch("/api/generate-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            prompt: storyData.scenes[i].bg_desc,
            minimaxApiKey: minimaxKey,
            stylePrefix: config.imageStylePrefix
          }),
        });

        if (!imgRes.ok) {
          const err = await imgRes.json();
          throw new Error(err.error || `${t.minimaxError} (${sceneNum})`);
        }

        const imgData = await imgRes.json();
        tempImages.push(imgData.image);
      }

      // 成功生成后存入本地 IndexedDB
      try {
        const storyId = Date.now();
        await saveStory(storyId, storyData.title, storyData, tempImages);
        const updatedList = await getStories();
        setHistoryList(updatedList);
      } catch (dbErr) {
        console.warn("写入本地 IndexedDB 失败，可能处于无痕模式:", dbErr);
      }

      setStory(storyData);
      setImages(tempImages);
    } catch (err) {
      console.error(err);
      setError(err.message || (language === "en" ? "Story ceremony interrupted, please check API keys." : "故事仪式中断，请检查 API 密钥是否正常"));
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  const nextScene = () => {
    if (currentScene < story.scenes.length - 1) {
      setCurrentScene(currentScene + 1);
    }
  };

  const prevScene = () => {
    if (currentScene > 0) {
      setCurrentScene(currentScene - 1);
    }
  };

  const resetAll = () => {
    setStory(null);
    setImages([]);
    setCurrentScene(0);
    setError(null);
  };

  const activeThemeData = THEMES[activeTheme] || THEMES.hogwarts;
  const dynamicThemeStyles = {
    "--theme-bg-start": activeThemeData.bgStart,
    "--theme-bg-mid": activeThemeData.bgMid,
    "--theme-bg-end": activeThemeData.bgEnd,
    "--theme-panel-bg": activeThemeData.panelBg,
    "--theme-panel-border": activeThemeData.panelBorder,
    "--theme-glow": activeThemeData.glowColor,
    "--theme-accent": activeThemeData.accentColor,
    "--theme-text": activeThemeData.textColor,
    "--theme-font": activeThemeData.font
  };

  const t = TRANSLATIONS[language];
  const presets = PRESET_PROMPTS[language];

  return (
    <div 
      style={dynamicThemeStyles} 
      className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 transition-colors duration-500"
    >
      {/* 顶部标题与设置栏 */}
      <header className="w-full max-w-5xl mb-8 flex justify-between items-center px-2">
        <div className="flex items-center gap-2">
          <BookOpen style={{ color: activeThemeData.accentColor }} className="w-6 h-6 animate-pulse" />
          <span 
            style={{ color: activeThemeData.accentColor }}
            className="font-extrabold text-base md:text-lg tracking-widest bg-clip-text text-transparent font-serif"
          >
            {activeTheme.includes("hogwarts") ? "GRIMOIRE CANVAS" : activeTheme.includes("cyberpunk") ? "NEON DECK" : activeTheme.includes("shinkai") ? "SHINKAI CORE" : "GOOGLE CANVAS"}
          </span>
        </div>
        
        <div className="flex items-center gap-2.5">
          {/* 📜 历史馆按钮 */}
          <button
            onClick={() => {
              setIsHistoryOpen(true);
              getStories().then(setHistoryList).catch(console.error);
            }}
            style={{ 
              color: activeThemeData.accentColor,
              borderColor: activeThemeData.panelBorder
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-zinc-950/10 text-xs hover:text-white transition-all font-serif cursor-pointer glow-border select-none"
          >
            <History className="w-3.5 h-3.5 animate-pulse" />
            {t.historyBtn}
          </button>

          {/* 中英双语快捷切换 */}
          <button
            onClick={toggleLanguage}
            style={{ 
              color: activeThemeData.accentColor,
              borderColor: activeThemeData.panelBorder
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-zinc-950/10 text-xs hover:text-white transition-all font-serif cursor-pointer glow-border select-none font-bold"
          >
            {language === "zh" ? "EN" : "中文"}
          </button>

          {/* ☀️ / 🌙 白天黑夜一键切换 */}
          <button
            onClick={toggleDayNight}
            style={{ 
              color: activeThemeData.accentColor,
              borderColor: activeThemeData.panelBorder
            }}
            className="flex items-center justify-center w-8 h-8 rounded-lg border bg-zinc-950/10 text-xs hover:text-white transition-all cursor-pointer glow-border select-none"
            title={language === "zh" ? "切换白天/黑夜" : "Toggle Light/Dark Theme"}
          >
            {activeThemeData.mode === "dark" ? (
              <Sun className="w-4 h-4 animate-spin-slow" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* 主配置面板按钮 */}
          <button
            onClick={() => {
              setIsSettingsOpen(true);
              setActiveTab("api");
            }}
            style={{ 
              color: activeThemeData.accentColor,
              borderColor: activeThemeData.panelBorder
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-zinc-950/10 text-xs hover:text-white transition-all font-serif cursor-pointer glow-border"
          >
            <Settings className="w-3.5 h-3.5" />
            {t.settingsBtn}
          </button>
        </div>
      </header>

      <main className="w-full max-w-5xl flex-col items-center justify-center flex">
        {/* 1. 错误提示卡 */}
        {error && (
          <div className="w-full max-w-2xl mb-6 p-4 rounded-xl border border-rose-900/30 bg-rose-950/10 text-rose-200 flex items-start gap-3 animate-fade-in font-serif">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-rose-400" />
            <div className="text-sm">
              <p className="font-bold mb-1">{t.errorTitle}</p>
              <p>{error}</p>
              <p className="text-xs text-rose-400/70 mt-2">{t.errorTip}</p>
            </div>
          </div>
        )}

        {/* 2. 灵感与生成输入卡 */}
        {!story && !loading && (
          <div 
            style={{ color: activeThemeData.textColor }}
            className="w-full max-w-2xl glass-panel p-6 md:p-8 rounded-2xl shadow-2xl animate-fade-in"
          >
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-extrabold mb-2 tracking-wide font-serif">
                {config.title}
              </h2>
              <p className="text-sm opacity-80 font-serif leading-relaxed px-4">
                {config.subtitle}
              </p>
            </div>

            <div className="space-y-6 font-serif">
              <div>
                <label 
                  style={{ color: activeThemeData.accentColor }}
                  className="block text-xs font-semibold uppercase tracking-widest mb-2"
                >
                  {t.inputTitle}
                </label>
                <textarea
                  style={{ 
                    borderColor: activeThemeData.panelBorder,
                    color: activeThemeData.textColor 
                  }}
                  className="w-full h-32 px-4 py-3 rounded-xl bg-zinc-950/5 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm transition-all resize-none shadow-inner"
                  placeholder={config.promptPlaceholder}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              {/* 推荐预设灵感 */}
              <div>
                <span className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                  {t.presetsTitle}
                </span>
                <div className="flex flex-wrap gap-2">
                  {presets.map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => setPrompt(preset)}
                      style={{ 
                        borderColor: activeThemeData.panelBorder,
                        color: activeThemeData.textColor
                      }}
                      className="text-xs px-3 py-1.5 rounded-lg bg-zinc-950/5 border opacity-80 hover:opacity-100 hover:bg-zinc-950/10 transition-all text-left cursor-pointer font-serif"
                    >
                      📜 {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* 唤醒魔法按钮 */}
              <button
                onClick={() => handleGenerate()}
                disabled={!prompt.trim()}
                style={{ 
                  background: activeThemeData.buttonBg,
                  borderColor: activeThemeData.panelBorder 
                }}
                className="w-full h-12 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-30 disabled:pointer-events-none shadow-lg border cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
                {config.buttonText}
              </button>
            </div>
          </div>
        )}

        {/* 3. 故事生成加载卡 */}
        {loading && (
          <div className="w-full max-w-md glass-panel p-8 rounded-2xl text-center flex flex-col items-center justify-center gap-6 shadow-2xl animate-fade-in">
            <div className="relative">
              <div 
                style={{ backgroundColor: activeThemeData.accentColor + "1a" }}
                className="absolute inset-0 blur-xl rounded-full animate-pulse"
              ></div>
              <Loader2 
                style={{ color: activeThemeData.accentColor }} 
                className="w-12 h-12 animate-spin relative" 
              />
            </div>
            <div className="space-y-2 font-serif" style={{ color: activeThemeData.textColor }}>
              <h3 className="text-lg font-bold">{t.loadingTitle}</h3>
              <p 
                style={{ color: activeThemeData.accentColor }} 
                className="text-xs animate-pulse"
              >
                {loadingStep}
              </p>
            </div>
            <div 
              style={{ borderTopColor: activeThemeData.panelBorder }}
              className="text-[10px] text-zinc-500 border-t pt-4 w-full font-serif"
            >
              {t.loadingTip}
            </div>
          </div>
        )}

        {/* 4. 视觉小说放映播放器 */}
        {story && images.length > 0 && (
          <div className="w-full max-w-4xl flex flex-col gap-6 animate-fade-in font-serif">
            
            {/* 顶栏信息与控制 */}
            <div className="flex justify-between items-center px-1" style={{ color: activeThemeData.textColor }}>
              <div className="flex flex-col">
                <span className="text-[10px] opacity-75 tracking-widest font-sans uppercase">{t.currentStory}</span>
                <span className="text-base md:text-lg font-bold tracking-wide font-serif">{story.title}</span>
              </div>
              <button
                onClick={resetAll}
                style={{ borderColor: activeThemeData.panelBorder, color: activeThemeData.textColor }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-zinc-950/20 text-xs hover:opacity-80 transition-all font-serif cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.recreateStory}
              </button>
            </div>

            {/* 播放器舞台 (16:9) */}
            <div 
              onClick={nextScene}
              style={{ borderColor: activeThemeData.panelBorder }}
              className="relative w-full aspect-video rounded-2xl overflow-hidden glass-panel border shadow-2xl group cursor-pointer"
            >
              {/* 高斯模糊大背景 */}
              <div 
                className="absolute inset-0 bg-cover bg-center filter blur-2xl opacity-30 scale-110"
                style={{ backgroundImage: `url(${images[currentScene]})` }}
              ></div>

              {/* 高画质场景原画 */}
              <div className="absolute inset-0 flex items-center justify-center p-2 md:p-4">
                <img 
                  src={images[currentScene]} 
                  alt={`Scene ${currentScene + 1}`} 
                  className="max-w-full max-h-full rounded-lg object-contain shadow-2xl border border-white/5 animate-ken-burns"
                />
              </div>

              {/* 章节与分镜数标签 */}
              <div 
                style={{ borderColor: activeThemeData.panelBorder, color: activeThemeData.textColor }}
                className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold bg-black/75 backdrop-blur-md border z-10 font-serif"
              >
                {t.chapterText} {currentScene + 1} / {story.scenes.length}
              </div>

              {/* 底部字幕台词与旁白框 */}
              <div 
                style={{ 
                  background: activeThemeData.panelBg,
                  borderColor: activeThemeData.panelBorder,
                  color: activeThemeData.textColor
                }}
                className="absolute bottom-4 inset-x-4 p-4 md:p-6 rounded-xl border flex flex-col gap-2 z-10 hover:border-opacity-60 transition-all shadow-xl"
              >
                {/* 旁白 */}
                {story.scenes[currentScene].narration && (
                  <p className="text-xs md:text-sm opacity-75 italic leading-relaxed">
                    {story.scenes[currentScene].narration}
                  </p>
                )}

                {/* 台词 */}
                {story.scenes[currentScene].character && (
                  <div 
                    style={{ borderTopColor: activeThemeData.panelBorder }}
                    className="flex flex-col gap-1 mt-1 border-t pt-2"
                  >
                    <span 
                      style={{ color: activeThemeData.accentColor }} 
                      className="text-xs md:text-sm font-bold tracking-widest"
                    >
                      【{story.scenes[currentScene].character}】
                    </span>
                    <p className="text-sm md:text-base font-semibold leading-relaxed">
                      “{story.scenes[currentScene].dialogue}”
                    </p>
                  </div>
                )}
                
                {/* 交互提示 */}
                <div 
                  style={{ color: activeThemeData.accentColor }}
                  className="text-[9px] tracking-wider text-right mt-2 animate-pulse flex items-center justify-end gap-1 select-none font-sans uppercase font-bold"
                >
                  {t.touchGuidance} <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            </div>

            {/* 播放器底部切幕导航 */}
            <div className="flex justify-between items-center px-1">
              <button
                disabled={currentScene === 0}
                onClick={prevScene}
                style={{ borderColor: activeThemeData.panelBorder, color: activeThemeData.textColor }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950/20 border text-xs hover:opacity-80 disabled:opacity-30 disabled:pointer-events-none transition-all font-serif"
              >
                <ChevronLeft className="w-4 h-4" />
                {t.prevScene}
              </button>

              {/* 小圆点定位 */}
              <div className="flex gap-2.5">
                {story.scenes.map((_, index) => (
                  <div 
                    key={index}
                    onClick={() => setCurrentScene(index)}
                    style={{
                      backgroundColor: currentScene === index ? activeThemeData.accentColor : "rgb(120, 113, 108)"
                    }}
                    className={`w-2 h-2 rounded-full cursor-pointer transition-all ${
                      currentScene === index ? "scale-125 w-4" : "hover:bg-stone-500"
                    }`}
                  ></div>
                ))}
              </div>

              {currentScene === story.scenes.length - 1 ? (
                <button
                  onClick={resetAll}
                  style={{ 
                    background: activeThemeData.buttonBg,
                    borderColor: activeThemeData.panelBorder 
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs text-white font-bold transition-all shadow-lg border font-serif"
                >
                  <RotateCcw className="w-4 h-4 text-yellow-100" />
                  {t.replayStory}
                </button>
              ) : (
                <button
                  onClick={nextScene}
                  style={{ borderColor: activeThemeData.panelBorder, color: activeThemeData.textColor }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950/20 border text-xs hover:opacity-80 transition-all font-serif"
                >
                  {t.nextScene}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

          </div>
        )}
      </main>

      {/* 5. 魔导核心配置面板 (Modal) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in text-gray-200">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl border relative">
            <button 
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-all cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-lg font-bold text-amber-100 mb-4 font-serif tracking-wide border-b pb-3 flex items-center gap-2"
                style={{ borderBottomColor: activeThemeData.panelBorder }}>
              {t.modalTitle}
            </h3>

            {/* 配置面板 Tabs 选项卡 */}
            <div className="flex border-b border-zinc-800 mb-5 text-sm font-serif"
                 style={{ borderBottomColor: activeThemeData.panelBorder + "50" }}>
              <button
                onClick={() => setActiveTab("api")}
                style={{
                  borderBottomColor: activeTab === "api" ? activeThemeData.accentColor : "transparent",
                  color: activeTab === "api" ? activeThemeData.accentColor : "rgb(115, 115, 115)"
                }}
                className={`pb-2 px-4 border-b-2 transition-all cursor-pointer ${
                  activeTab === "api" ? "font-bold" : "hover:text-zinc-300"
                }`}
              >
                {t.modalTabApi}
              </button>
              <button
                onClick={() => setActiveTab("style")}
                style={{
                  borderBottomColor: activeTab === "style" ? activeThemeData.accentColor : "transparent",
                  color: activeTab === "style" ? activeThemeData.accentColor : "rgb(115, 115, 115)"
                }}
                className={`pb-2 px-4 border-b-2 transition-all cursor-pointer ${
                  activeTab === "style" ? "font-bold" : "hover:text-zinc-300"
                }`}
              >
                {t.modalTabStyle}
              </button>
            </div>

            <div className="space-y-4 font-serif text-sm">
              {/* Tab 1: 密钥设置 */}
              {activeTab === "api" && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.apiKeyGemini}</label>
                    <input 
                      type="password"
                      style={{ borderColor: activeThemeData.panelBorder }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all font-sans"
                      placeholder={t.apiKeyGeminiPlaceholder}
                      value={geminiKeyInput}
                      onChange={(e) => setGeminiKeyInput(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.apiKeyDeepseek}</label>
                    <input 
                      type="password"
                      style={{ borderColor: activeThemeData.panelBorder }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all font-sans"
                      placeholder={t.apiKeyDeepseekPlaceholder}
                      value={deepseekKeyInput}
                      onChange={(e) => setDeepseekKeyInput(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.apiKeyMinimax}</label>
                    <input 
                      type="password"
                      style={{ borderColor: activeThemeData.panelBorder }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all font-sans"
                      placeholder={t.apiKeyMinimaxPlaceholder}
                      value={minimaxKeyInput}
                      onChange={(e) => setMinimaxKeyInput(e.target.value)}
                    />
                  </div>
                  
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-sans pt-2 border-t border-zinc-900">
                    {t.apiTip}
                  </p>
                </div>
              )}

              {/* Tab 2: 皮肤与文案外观设置 */}
              {activeTab === "style" && (
                <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1 animate-fade-in scrollbar-none text-gray-200">
                  {/* 一键皮肤切换 */}
                  <div className="bg-zinc-950/60 p-3 rounded-xl border" style={{ borderColor: activeThemeData.panelBorder + "30" }}>
                    <label 
                      style={{ color: activeThemeData.accentColor }}
                      className="block text-xs font-bold mb-2 uppercase tracking-wider animate-pulse"
                    >
                      {t.styleThemeSelect}
                    </label>
                    <select
                      value={themeInput}
                      onChange={(e) => handleThemeInputChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs cursor-pointer focus:outline-none"
                    >
                      {Object.keys(THEMES).map((themeKey) => (
                        <option key={themeKey} value={themeKey}>
                          {THEMES[themeKey].name}
                        </option>
                      ))}
                    </select>
                    
                    <label className="flex items-center gap-2 mt-3 text-xs text-zinc-400 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        checked={syncPresets}
                        onChange={(e) => setSyncPresets(e.target.checked)}
                        className="rounded border-zinc-800 bg-zinc-900 text-amber-500 focus:ring-0 cursor-pointer"
                      />
                      {t.styleThemeAutoSync}
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.styleTitleLabel}</label>
                    <input 
                      type="text"
                      style={{ borderColor: activeThemeData.panelBorder }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.styleSubtitleLabel}</label>
                    <textarea
                      style={{ borderColor: activeThemeData.panelBorder }}
                      className="w-full h-14 px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all resize-none"
                      value={subtitleInput}
                      onChange={(e) => setSubtitleInput(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.stylePlaceholderLabel}</label>
                    <textarea
                      style={{ borderColor: activeThemeData.panelBorder }}
                      className="w-full h-14 px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all resize-none"
                      value={placeholderInput}
                      onChange={(e) => setPlaceholderInput(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.styleBtnTextLabel}</label>
                      <input 
                        type="text"
                        style={{ borderColor: activeThemeData.panelBorder }}
                        className="w-full px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all"
                        value={buttonTextInput}
                        onChange={(e) => setButtonTextInput(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.styleLoadingTextLabel}</label>
                      <input 
                        type="text"
                        style={{ borderColor: activeThemeData.panelBorder }}
                        className="w-full px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all"
                        value={loadingInput}
                        onChange={(e) => setLoadingInput(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 tracking-wider font-semibold">{t.styleStylePrefixLabel}</label>
                    <textarea
                      style={{ borderColor: activeThemeData.panelBorder }}
                      className="w-full h-14 px-3 py-2 rounded-xl bg-zinc-950/80 border focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-200 text-xs transition-all resize-none font-sans"
                      value={stylePrefixInput}
                      onChange={(e) => setStylePrefixInput(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* 弹窗底部操作按钮 */}
              <div 
                style={{ borderTopColor: activeThemeData.panelBorder }}
                className="flex justify-between items-center pt-4 border-t"
              >
                {activeTab === "style" ? (
                  <button 
                    onClick={handleResetConfig}
                    className="flex items-center gap-1 text-[11px] text-rose-500 hover:text-rose-400 transition-all cursor-pointer font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.resetBtn}
                  </button>
                ) : (
                  <div />
                )}
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => setIsSettingsOpen(false)}
                    className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all text-xs cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button 
                    onClick={saveAllSettings}
                    style={{ 
                      background: activeThemeData.buttonBg,
                      borderColor: activeThemeData.panelBorder 
                    }}
                    className="px-4 py-2 rounded-lg text-white font-bold transition-all text-xs border shadow-md cursor-pointer"
                  >
                    {t.save}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. 历史创作馆 (Modal) */}
      {isHistoryOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in text-gray-200">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl border relative flex flex-col max-h-[85vh]">
            <button 
              onClick={() => setIsHistoryOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-all cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 
              style={{ borderBottomColor: activeThemeData.panelBorder, color: activeThemeData.accentColor }}
              className="text-lg font-bold mb-4 font-serif tracking-wide border-b pb-3 flex items-center gap-2"
            >
              <History className="w-5 h-5" />
              {t.historyTitle}
            </h3>

            {/* 历史故事滚动列表 */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4 scrollbar-none my-2">
              {historyList.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 font-serif text-sm">
                  {t.emptyHistory}
                </div>
              ) : (
                historyList.map((item) => (
                  <div 
                    key={item.id}
                    style={{ borderColor: activeThemeData.panelBorder + "30" }}
                    className="p-3.5 rounded-xl border bg-zinc-950/20 hover:bg-zinc-950/40 transition-all flex flex-col gap-3 group"
                  >
                    {/* 头部：标题与删除 */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-col">
                        <span 
                          style={{ color: activeThemeData.textColor }}
                          className="font-bold text-sm font-serif leading-snug"
                        >
                          {item.title}
                        </span>
                        <span className="text-[10px] text-zinc-500 mt-1 font-sans">
                          {new Date(item.timestamp).toLocaleString(language === "zh" ? "zh-CN" : "en-US")}
                        </span>
                      </div>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (confirm(language === "zh" ? "确定要删除这条历史记录吗？" : "Are you sure you want to delete this story?")) {
                            await deleteStory(item.id);
                            const updatedList = await getStories();
                            setHistoryList(updatedList);
                            if (story && story.title === item.title) {
                              resetAll();
                            }
                          }
                        }}
                        className="text-zinc-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
                        title={t.deleteBtn}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* 中部：原画缩略图 */}
                    <div className="flex gap-2 overflow-x-auto py-1 scrollbar-none">
                      {item.images && item.images.map((img, idx) => (
                        <div key={idx} className="relative aspect-video w-20 rounded-md overflow-hidden border border-white/5 bg-zinc-900 flex-shrink-0 shadow-md">
                          <img src={img} alt={`Scene ${idx+1}`} className="object-cover w-full h-full" />
                        </div>
                      ))}
                    </div>

                    {/* 底部：一键载入阅读 */}
                    <button
                      onClick={() => {
                        setStory(item.story);
                        setImages(item.images);
                        setCurrentScene(0);
                        setIsHistoryOpen(false);
                      }}
                      style={{ 
                        borderColor: activeThemeData.panelBorder,
                        color: activeThemeData.textColor
                      }}
                      className="w-full py-1.5 rounded-lg border text-xs font-semibold text-center hover:bg-zinc-950/30 transition-all cursor-pointer font-serif"
                    >
                      {t.loadBtn}
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* 提示信息 */}
            <div 
              style={{ borderTopColor: activeThemeData.panelBorder }}
              className="text-[10px] text-zinc-500 border-t pt-3 w-full font-serif mt-2 leading-relaxed"
            >
              {t.historyTip}
            </div>
          </div>
        </div>
      )}

      {/* 底部版权信息 */}
      <footer 
        style={{ borderTopColor: activeThemeData.panelBorder + "30" }}
        className="w-full max-w-5xl mt-16 text-center text-[10px] text-zinc-500 border-t pt-6 font-serif tracking-widest"
      >
        {t.footerText} {activeThemeData.name.split(" ")[1]}.
      </footer>
    </div>
  );
}
