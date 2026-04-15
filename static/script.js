async function analyzeText() {
    const text = document.getElementById("textInput").value;
    const resultDiv = document.getElementById("result");

    // 🧠 Input validation
    if (!text.trim()) {
        resultDiv.innerHTML = `
            <div class='card' style='text-align: center; border-left: 5px solid #cbd5e1;'>
                <p style='color: var(--text-light);'>
                    The analyzer needs some text to work with. Feel free to type or paste something above.
                </p>
            </div>
        `;
        return;
    }

    if (text.length > 500) {
        resultDiv.innerHTML = `<div class='card'>Text too long (max 500 characters)</div>`;
        return;
    }

    // 🔥 Start loading
    resultDiv.classList.add("loading");
    resultDiv.innerHTML = `
        <div class='card' style='text-align:center;'>
            <div class="loader"></div>
            <p style='color: var(--primary); font-weight: 600;'>Analyzing patterns...</p>
        </div>
    `;

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: text })
        });

        const data = await response.json();

        if (!response.ok || !data) {
            throw new Error("Invalid response");
        }

        console.log("API Response:", data);

        // ✅ Support both backend formats
        const primary = data.primary_emotion || data.primary;
        const secondary = data.secondary_emotion || data.secondary;
        const summary = data.blend_summary || data.summary;
        const blend = data.blend_detected ?? data.blend;

        // 🎨 Build emotion bars
        let emotionsHtml = "";

        if (data.all_emotions) {
            data.all_emotions.forEach(item => {
                emotionsHtml += `
                    <div class="emotion-bar-container">
                        <span class="emotion-name">${item.emotion}</span>
                        <div class="bar-bg">
                            <div class="bar-fill" 
                                style="width: ${item.score}%; background: ${getEmotionColor(item.emotion)}">
                            </div>
                        </div>
                        <span class="emotion-percent">${item.score}%</span>
                    </div>`;
            });
        } else if (data.all_scores) {
            for (const [emotion, score] of Object.entries(data.all_scores)) {
                emotionsHtml += `
                    <div class="emotion-bar-container">
                        <span class="emotion-name">${emotion}</span>
                        <div class="bar-bg">
                            <div class="bar-fill" 
                                style="width: ${score}%; background: ${getEmotionColor(emotion)}">
                            </div>
                        </div>
                        <span class="emotion-percent">${score}%</span>
                    </div>`;
            }
        }

        // ✅ Render result
        resultDiv.innerHTML = `
            <div class="card result-card">
                <span class="blend-badge">
                    ${blend ? "Complex Blend Detected" : "Single Emotion Dominant"}
                </span>

                <h2>${data.blend_title}</h2>
                <p style="color: var(--text-light);">${summary}</p>
                
                <div class="main-result-grid">
                    <div class="stat-item">
                        <span class="stat-label">Primary</span>
                        <span class="stat-value" style="color:var(--primary)">${primary}</span>
                    </div>

                    <div class="stat-item">
                        <span class="stat-label">Confidence</span>
                        <span class="stat-value">${data.confidence}%</span>
                    </div>

                    <div class="stat-item">
                        <span class="stat-label">Secondary</span>
                        <span class="stat-value">${secondary}</span>
                    </div>
                </div>

                <div class="all-scores-list">
                    <h3>Detailed Breakdown</h3>
                    ${emotionsHtml}
                </div>
            </div>
        `;

        resultDiv.classList.remove("loading");

    } catch (error) {
        console.error("Error:", error);
        resultDiv.classList.remove("loading");

        // 🧠 Smart fallback with negation
        const detectedEmotion = getSmartFallback(text);

        const fallbackData = {
            primary_emotion: detectedEmotion,
            secondary_emotion: "neutral",
            confidence: 60,
            blend_title: `${capitalize(detectedEmotion)} State`,
            blend_summary: `Detected a likely ${detectedEmotion} tone based on contextual keywords.`,
            all_emotions: [
                { emotion: detectedEmotion, score: 60 },
                { emotion: "neutral", score: 25 },
                { emotion: "mixed", score: 15 }
            ]
        };

        let emotionsHtml = "";
        fallbackData.all_emotions.forEach(item => {
            emotionsHtml += `
                <div class="emotion-bar-container">
                    <span class="emotion-name">${item.emotion}</span>
                    <div class="bar-bg">
                        <div class="bar-fill" 
                            style="width: ${item.score}%; background: ${getEmotionColor(item.emotion)}">
                        </div>
                    </div>
                    <span class="emotion-percent">${item.score}%</span>
                </div>`;
        });

        resultDiv.innerHTML = `
            <div class="card result-card" style="border-left: 5px solid #94a3b8;">
                <span class="blend-badge" style="background:#f1f5f9; color:#64748b;">
                    Fallback Analysis Mode
                </span>

                <h2>${fallbackData.blend_title}</h2>
                <p style="color: var(--text-light);">${fallbackData.blend_summary}</p>

                <div class="main-result-grid">
                    <div class="stat-item">
                        <span class="stat-label">Primary</span>
                        <span class="stat-value">${fallbackData.primary_emotion}</span>
                    </div>

                    <div class="stat-item">
                        <span class="stat-label">Confidence</span>
                        <span class="stat-value">${fallbackData.confidence}%</span>
                    </div>

                    <div class="stat-item">
                        <span class="stat-label">Secondary</span>
                        <span class="stat-value">${fallbackData.secondary_emotion}</span>
                    </div>
                </div>

                <div class="all-scores-list">
                    <h3>Estimated Breakdown</h3>
                    ${emotionsHtml}
                </div>

                <p style="font-size: 0.8rem; color:#94a3b8; text-align:center;">
                    ⚠️ Using backup logic (model unavailable)
                </p>
            </div>
        `;
    }
}

// 🧠 Smart fallback with negation handling
function getSmartFallback(text) {
    const t = text.toLowerCase();

    const rules = [
        { keywords: ["happy", "good", "great", "nice", "awesome", "birthday", "love"], emotion: "joy" },
        { keywords: ["wow", "amazing", "unexpected", "surprise"], emotion: "surprise" },
        { keywords: ["sad", "bad", "cry", "upset", "depressed","ill"], emotion: "sadness" },
        { keywords: ["angry", "mad", "hate", "furious"], emotion: "anger" },
        { keywords: ["scared", "fear", "afraid", "nervous"], emotion: "fear" }
    ];

    const negations = ["not", "no", "never", "n't"];

    for (const rule of rules) {
        for (const word of rule.keywords) {
            if (t.includes(word)) {

                for (const neg of negations) {
                    if (t.includes(neg + " " + word)) {
                        return "neutral";
                    }
                }

                return rule.emotion;
            }
        }
    }

    return "neutral";
}

// 🎨 Emotion colors
function getEmotionColor(emotion) {
    const colors = {
        joy: "#facc15",
        sadness: "#60a5fa",
        anger: "#f87171",
        fear: "#a78bfa",
        love: "#fb7185",
        surprise: "#34d399",
        neutral: "#94a3b8"
    };
    return colors[emotion?.toLowerCase()] || "#6366f1";
}

// 🔤 Capitalize helper
function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}

// ✨ Popup
function closePopup() {
    const popup = document.getElementById("welcomePopup");
    popup.classList.add("hidden");
    setTimeout(() => {
        popup.style.display = "none";
        document.getElementById("textInput").focus();
    }, 400);
}

// ⚡ Ctrl + Enter shortcut
document.getElementById("textInput").addEventListener("keydown", function(e) {
    if (e.ctrlKey && e.key === "Enter") {
        analyzeText();
    }
});