import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { prompt, geminiApiKey, deepseekApiKey, language } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: "请输入故事主题" }, { status: 400 });
    }

    const gKey = geminiApiKey || process.env.GEMINI_API_KEY;
    const dsKey = deepseekApiKey || process.env.DEEPSEEK_API_KEY;

    if (!gKey && !dsKey) {
      return NextResponse.json({ 
        error: "未检测到有效的 LLM API 密钥。请点击右上角齿轮配置您的 Gemini API Key 或 DeepSeek API Key。" 
      }, { status: 400 });
    }

    const isEnglish = language === "en";
    const systemInstruction = `你是一个优秀的视觉小说（Visual Novel）编剧和导演。
请根据用户输入的故事主题，构思一个包含3个场景的精美故事。
你需要严格以 JSON 格式输出，不要包含任何 markdown 标记（如 \`\`\`json），直接输出 JSON 字符串。

JSON 结构体格式要求：
{
  "title": "故事的精彩标题",
  "scenes": [
    {
      "scene_number": 1,
      "bg_desc": "用于 AI 绘画模型生成背景插图的英文 Prompt。必须详细描绘场景、人物状态、光影、艺术风格。建议以 'anime style, digital painting' 开头，只用英文。例如: 'anime style, digital painting, a teenage girl with black hair standing at the school gate at sunset, sakura petals falling, warm golden light, cinematic composition, highly detailed'",
      "narration": "旁白叙事文字，用于烘托气氛或过渡剧情",
      "character": "本幕说话的人物名字，若本幕纯为旁白，请留空字符串",
      "dialogue": "本幕人物说出的台词，若无台词，请留空字符串"
    }
  ]
}
确保有且仅有 3 个场景（scenes 数组长度为 3），每个场景的 bg_desc 差异化明显以表现剧情推进。
${isEnglish ? "IMPORTANT: The output JSON fields 'title', 'narration', 'character', and 'dialogue' MUST be fully written in English." : "重要提示：输出的 JSON 字段 'title', 'narration', 'character', 'dialogue' 必须全部使用中文。"}
`;

    // 1. 优先通道：走 Google Gemini
    if (gKey) {
      console.log("正在使用 Gemini 引擎生成故事剧本...");
      const genAI = new GoogleGenerativeAI(gKey);
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        systemInstruction: systemInstruction
      });

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: `故事主题: ${prompt}` }] }],
        generationConfig: {
          responseMimeType: "application/json",
        }
      });

      const responseText = result.response.text();
      const storyData = JSON.parse(responseText);
      return NextResponse.json(storyData);
    } 
    
    // 2. 备用通道：走 DeepSeek V3
    if (dsKey) {
      console.log("未检测到 Gemini 密钥，自动降级调用 DeepSeek V3 接口生成故事...");
      const url = "https://api.deepseek.com/chat/completions";
      
      const payload = {
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: `故事主题: ${prompt}` }
        ],
        response_format: { type: "json_object" } // 强约束 DeepSeek 吐出合法 JSON
      };

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${dsKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("DeepSeek API 请求报错:", errorText);
        return NextResponse.json({ error: `DeepSeek API 报错: ${response.status} - ${errorText}` }, { status: response.status });
      }

      const result = await response.json();
      if (!result.choices || result.choices.length === 0) {
        return NextResponse.json({ error: "DeepSeek API 未返回有效的内容" }, { status: 500 });
      }

      const responseText = result.choices[0].message.content;
      const storyData = JSON.parse(responseText);
      return NextResponse.json(storyData);
    }

  } catch (error) {
    console.error("生成剧本异常错误:", error);
    return NextResponse.json({ error: error.message || "故事剧本生成失败" }, { status: 500 });
  }
}
