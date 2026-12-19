
const ALLOWED_ORIGIN = "https://jayvenz1212.github.io";

function corsHeaders() {
    return {
        "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Vary": "Origin"
    };
}

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders(),
            "Content-Type": "application/json"
        }
    });
}

function bytesToBase64(bytes) {
    let binary = "";
    const chunkSize = 0x8000;

    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(
            ...bytes.subarray(i, i + chunkSize)
        );
    }

    return btoa(binary);
}

function getOutputText(data) {
    if (typeof data.output_text === "string") {
        return data.output_text;
    }

    const parts = [];

    for (const item of data.output || []) {
        for (const content of item.content || []) {
            if (content.type === "output_text" && content.text) {
                parts.push(content.text);
            }
        }
    }

    return parts.join("\n");
}

export default {
    async fetch(request, env) {
        const origin = request.headers.get("Origin");

        if (origin !== ALLOWED_ORIGIN) {
            return new Response("Origin not allowed.", {
                status: 403
            });
        }

        if (request.method === "OPTIONS") {
            return new Response(null, {
                status: 204,
                headers: corsHeaders()
            });
        }

        if (request.method !== "POST") {
            return jsonResponse({
                error: "Only POST requests are supported."
            }, 405);
        }

        if (!env.OPENAI_API_KEY) {
            return jsonResponse({
                error: "The AI API key is not configured."
            }, 500);
        }

        try {
            const formData = await request.formData();
            const file = formData.get("image");

            if (!file || typeof file.arrayBuffer !== "function") {
                return jsonResponse({
                    error: "No food picture was received."
                }, 400);
            }

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp",
                "image/gif"
            ];

            if (!allowedTypes.includes(file.type)) {
                return jsonResponse({
                    error: "Please upload a JPG, PNG, WEBP, or GIF image."
                }, 400);
            }

            if (file.size > 10 * 1024 * 1024) {
                return jsonResponse({
                    error: "The image must be smaller than 10 MB."
                }, 400);
            }

            const bytes = new Uint8Array(await file.arrayBuffer());
            const base64 = bytesToBase64(bytes);

            const imageData =
                `data:${file.type};base64,${base64}`;

            const aiResponse = await fetch(
                "https://api.openai.com/v1/responses",
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        model: "gpt-6-luna",
                        store: false,
                        instructions: `
You are a food nutrition estimation assistant.

Examine the uploaded food photograph.
Identify the visible food and estimate a reasonable serving size.

Return ONLY valid JSON using exactly these fields:
{
  "foodName": "Food name",
  "servingSize": "Estimated serving size",
  "protein": 0,
  "carbs": 0,
  "fat": 0,
  "calories": 0
}

All nutrient values must be numbers, not strings.
Estimate the nutrition for the entire visible serving.
Use grams for protein, carbohydrates, and fat.
Use kilocalories for calories.

Do not claim the estimates are exact.
If the food or serving size is unclear, make a cautious estimate.
Do not invent ingredients that cannot reasonably be identified.
Do not include Markdown or explanations outside the JSON.
                        `,
                        input: [
                            {
                                role: "user",
                                content: [
                                    {
                                        type: "input_text",
                                        text: "Analyze this meal and estimate its nutrition."
                                    },
                                    {
                                        type: "input_image",
                                        image_url: imageData,
                                        detail: "high"
                                    }
                                ]
                            }
                        ],
                        max_output_tokens: 350
                    })
                }
            );

            const aiData = await aiResponse.json();

            if (!aiResponse.ok) {
                return jsonResponse({
                    error: "The AI service could not analyze the image. Check your API account, model access, and billing."
                }, 502);
            }

            const outputText = getOutputText(aiData);

            if (!outputText) {
                return jsonResponse({
                    error: "The AI returned an empty response."
                }, 502);
            }

            const cleanedText = outputText
                .replace(/^```json\s*/i, "")
                .replace(/^```\s*/i, "")
                .replace(/\s*```$/, "")
                .trim();

            const result = JSON.parse(cleanedText);

            const nutrition = {
                foodName: String(result.foodName || "Unidentified meal"),
                servingSize: String(result.servingSize || "Estimated serving"),
                protein: Number(result.protein),
                carbs: Number(result.carbs),
                fat: Number(result.fat),
                calories: Number(result.calories)
            };

            for (const key of [
                "protein",
                "carbs",
                "fat",
                "calories"
            ]) {
                if (
                    !Number.isFinite(nutrition[key]) ||
                    nutrition[key] < 0
                ) {
                    throw new Error("Invalid nutrition values.");
                }
            }

            return jsonResponse(nutrition);

        } catch (error) {
            return jsonResponse({
                error: "Food analysis failed. Please try another clear picture."
            }, 500);
        }
    }
};
