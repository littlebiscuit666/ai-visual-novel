import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { prompt, minimaxApiKey, stylePrefix } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: "请输入画面描述 Prompt" }, { status: 400 });
    }

    const apiKey = minimaxApiKey || process.env.MINIMAX_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ 
        error: "未检测到有效的 MiniMax API Key。请点击右上角齿轮设置您的 API Key，或在服务端配置环境变量。" 
      }, { status: 400 });
    }

    // 拼装 MiniMax 官方图像生成请求
    // 使用传入的可定制风格前缀，如果未传入则默认使用唯美动漫插画风
    const enhancedPrompt = `${stylePrefix || "anime style, beautiful digital illustration, highly detailed, masterpieces"}, ${prompt}`;
    
    // 默认使用国内优化域名 api.minimaxi.com
    const url = "https://api.minimaxi.com/v1/image_generation";

    const payload = {
      model: "image-01",
      prompt: enhancedPrompt,
      aspect_ratio: "16:9",
      response_format: "base64"
    };

    console.log(`正在请求 MiniMax 图像生成，Prompt: ${enhancedPrompt}`);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("MiniMax API 请求报错:", errorText);
      return NextResponse.json({ error: `MiniMax API 报错: ${response.status} - ${errorText}` }, { status: response.status });
    }

    const result = await response.json();
    
    if (!result.data || !result.data.image_base64 || result.data.image_base64.length === 0) {
      console.error("MiniMax 响应没有图片数据:", result);
      return NextResponse.json({ error: "MiniMax API 未返回有效图片数据" }, { status: 500 });
    }

    // 获取第一张生成图片的 Base64 数据
    const base64Image = result.data.image_base64[0];
    
    return NextResponse.json({
      image: `data:image/jpeg;base64,${base64Image}`
    });

  } catch (error) {
    console.error("生成图像错误:", error);
    return NextResponse.json({ error: error.message || "图像生成失败" }, { status: 500 });
  }
}
