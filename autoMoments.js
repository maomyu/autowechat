/**
 * autoMoments.js —— 最小可运行 Demo
 * 功能：调用 DeepSeek 生成一条朋友圈文案 → 自动打开微信 → 发布纯文字朋友圈
 *
 * 运行环境：AutoJs6 (https://github.com/SuperMonster003/AutoJs6)
 * 前置条件：
 *   1) 手机装好 AutoJs6 和 微信
 *   2) 给 AutoJs6 开启【无障碍服务】权限
 *   3) 把下面 config 里的 DEEPSEEK_API_KEY 换成你自己的
 *
 * ⚠️ 免责：仅供个人学习/自用。个人微信自动化有封号风险，请用小号、低频、拟真操作。
 */

// ============ 配置区（改这里） ============
var config = {
    DEEPSEEK_API_KEY: "sk-你自己的key",              // 在 https://platform.deepseek.com 申请
    DEEPSEEK_URL: "https://api.deepseek.com/chat/completions",
    // 生成文案的主题 / 人设，按你的业务改
    PROMPT: "你是一个卖精品女装的店主。写一条真实、口语化的朋友圈文案，" +
            "20-40字，带1-2个emoji，不要像广告，像朋友在分享。只输出文案本身，不要引号。",
};
// ========================================

// —— 1. 调 DeepSeek 生成文案 ——
function generateText() {
    toastLog("正在让 AI 生成文案...");
    var res = http.postJson(config.DEEPSEEK_URL, {
        model: "deepseek-chat",
        messages: [{ role: "user", content: config.PROMPT }],
        temperature: 1.1
    }, {
        headers: {
            "Authorization": "Bearer " + config.DEEPSEEK_API_KEY,
            "Content-Type": "application/json"
        }
    });

    if (res.statusCode != 200) {
        toastLog("AI 请求失败: " + res.statusCode);
        exit();
    }
    var text = res.body.json().choices[0].message.content.trim();
    log("AI 文案：" + text);
    return text;
}

// —— 2. 打开微信朋友圈 ——
function openMoments() {
    toastLog("打开微信...");
    app.launchApp("微信");
    sleep(3000);

    // 点【发现】tab（底部）。不同机型坐标不同，优先用文字找。
    if (text("发现").exists()) {
        text("发现").findOne().parent().click();
    } else {
        toastLog("没找到【发现】，请手动切到发现页再重试");
    }
    sleep(1500);

    // 点【朋友圈】
    if (text("朋友圈").exists()) {
        text("朋友圈").findOne().click();
    } else {
        click("朋友圈"); // 兜底
    }
    sleep(2500);
}

// —— 3. 发布纯文字朋友圈（长按相机按钮） ——
function postText(content) {
    toastLog("准备发布...");

    // 朋友圈右上角相机按钮：长按 = 发纯文字
    // desc 通常是 "拍照分享"，位置在右上角，这里用坐标兜底（右上角）
    var camera = desc("拍照分享").findOnce();
    if (camera != null) {
        var b = camera.bounds();
        press(b.centerX(), b.centerY(), 800); // 长按 0.8 秒
    } else {
        // 坐标兜底：屏幕右上角
        press(device.width - 90, 160, 800);
    }
    sleep(2500);

    // 在输入框粘贴文案
    setClip(content);
    sleep(500);
    var input = className("EditText").findOne(5000);
    input.click();
    sleep(500);
    // 粘贴
    input.paste ? input.paste() : (input.setText(content));
    sleep(1500);

    // 点右上角【发表】
    if (text("发表").exists()) {
        text("发表").findOne().click();
        toastLog("已发表 ✅");
    } else {
        toastLog("没找到【发表】按钮，请手动确认");
    }
}

// —— 主流程 ——
function main() {
    // 必须先开无障碍
    auto.waitFor();

    var content = generateText();
    openMoments();
    postText(content);

    log("完成。");
}

main();
