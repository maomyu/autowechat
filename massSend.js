/**
 * massSend.js —— 群发 Demo（进阶，选看）
 * 功能：读取好友/群名单 → 每个都让 AI 生成一条差异化文案 → 逐个发送
 *
 * 运行环境：AutoJs6
 * ⚠️ 群发极易触发风控。务必：每次 < 50 人、加大随机延时、内容差异化、用小号先测。
 */

var config = {
    DEEPSEEK_API_KEY: "sk-你自己的key",
    DEEPSEEK_URL: "https://api.deepseek.com/chat/completions",
    // 要群发的对象（微信里的备注名/昵称，必须能被搜索到）
    TARGETS: ["张三", "李四", "王五"],
    // 每条消息之间随机等待区间（毫秒），拟真很重要
    MIN_DELAY: 8000,
    MAX_DELAY: 20000,
};

function aiText(nickname) {
    var res = http.postJson(config.DEEPSEEK_URL, {
        model: "deepseek-chat",
        messages: [{
            role: "user",
            content: "给微信好友『" + nickname + "』写一句自然的问候+新品通知，" +
                     "20字内，口语化，带1个emoji，每次都不一样。只输出内容。"
        }],
        temperature: 1.2
    }, { headers: { "Authorization": "Bearer " + config.DEEPSEEK_API_KEY } });
    return res.body.json().choices[0].message.content.trim();
}

function sendTo(name, content) {
    app.launchApp("微信");
    sleep(2000);
    // 点顶部搜索
    if (id("com.tencent.mm:id/search").exists()) {
        id("com.tencent.mm:id/search").findOne().click();
    } else if (desc("搜索").exists()) {
        desc("搜索").findOne().click();
    }
    sleep(1500);
    setText(name);
    sleep(2000);
    // 点第一个搜索结果
    if (text(name).exists()) {
        text(name).findOne().click();
    }
    sleep(2000);
    // 输入框
    var input = className("EditText").findOne(5000);
    input.click();
    setText(content);
    sleep(800);
    // 点发送
    if (text("发送").exists()) text("发送").findOne().click();
    sleep(1000);
    back(); // 退回
    sleep(1000);
    back();
}

function rand(min, max) { return Math.floor(Math.random() * (max - min) + min); }

function main() {
    auto.waitFor();
    config.TARGETS.forEach(function (name, i) {
        toastLog("(" + (i + 1) + "/" + config.TARGETS.length + ") 发给 " + name);
        var content = aiText(name);
        log(name + " => " + content);
        sendTo(name, content);
        var wait = rand(config.MIN_DELAY, config.MAX_DELAY);
        toastLog("随机等待 " + Math.round(wait / 1000) + " 秒...");
        sleep(wait);
    });
    toastLog("群发完成 ✅");
}

main();
