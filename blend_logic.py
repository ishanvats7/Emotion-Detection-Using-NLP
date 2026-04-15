def get_blend_result(primary_emotion, secondary_emotion, blend_detected):
    if not blend_detected:
        return {
            "title": "Single Dominant Emotion",
            "summary": f"This text is mainly showing {primary_emotion}."
        }

    key = tuple(sorted([primary_emotion.lower(), secondary_emotion.lower()]))

    blend_map = {
        ("anger", "disgust"): {"title": "Hostile Rejection", "summary": "This text shows anger mixed with strong dislike or rejection."},
        ("anger", "fear"): {"title": "Defensive Tension", "summary": "This text shows anger mixed with fear or insecurity."},
        ("anger", "joy"): {"title": "Intense Excitement", "summary": "This text shows energetic positivity mixed with forceful emotion."},
        ("anger", "neutral"): {"title": "Controlled Frustration", "summary": "This text shows restrained anger under a calm surface."},
        ("anger", "sadness"): {"title": "Pain and Frustration", "summary": "This text shows sadness mixed with anger."},
        ("anger", "shame"): {"title": "Self-Directed Conflict", "summary": "This text shows anger mixed with guilt or embarrassment."},
        ("anger", "surprise"): {"title": "Shocked Reaction", "summary": "This text shows anger triggered by something unexpected."},

        ("disgust", "fear"): {"title": "Aversion and Anxiety", "summary": "This text shows discomfort mixed with fear."},
        ("disgust", "joy"): {"title": "Conflicted Reaction", "summary": "This text shows positive feeling mixed with dislike or discomfort."},
        ("disgust", "neutral"): {"title": "Detached Disapproval", "summary": "This text shows rejection in a controlled tone."},
        ("disgust", "sadness"): {"title": "Emotional Repulsion", "summary": "This text shows sadness mixed with disgust."},
        ("disgust", "shame"): {"title": "Embarrassed Discomfort", "summary": "This text shows shame mixed with strong discomfort."},
        ("disgust", "surprise"): {"title": "Shocked Dislike", "summary": "This text shows surprise mixed with disgust."},

        ("fear", "joy"): {"title": "Hope and Anxiety", "summary": "This text shows happiness mixed with nervousness."},
        ("fear", "neutral"): {"title": "Quiet Unease", "summary": "This text shows fear in a controlled or muted form."},
        ("fear", "sadness"): {"title": "Emotional Distress", "summary": "This text shows sadness mixed with worry."},
        ("fear", "shame"): {"title": "Insecure Vulnerability", "summary": "This text shows fear mixed with shame or self-consciousness."},
        ("fear", "surprise"): {"title": "Alarmed Shock", "summary": "This text shows fear triggered by something unexpected."},

        ("joy", "neutral"): {"title": "Calm Positivity", "summary": "This text shows happiness in a balanced and steady way."},
        ("joy", "sadness"): {"title": "Bittersweet Emotion", "summary": "This text shows happiness mixed with sadness."},
        ("joy", "shame"): {"title": "Shy Happiness", "summary": "This text shows joy mixed with embarrassment or self-consciousness."},
        ("joy", "surprise"): {"title": "Excited Delight", "summary": "This text shows joy with surprise."},

        ("neutral", "sadness"): {"title": "Quiet Sadness", "summary": "This text shows sadness in a restrained way."},
        ("neutral", "shame"): {"title": "Hidden Embarrassment", "summary": "This text shows shame beneath a controlled tone."},
        ("neutral", "surprise"): {"title": "Mild Astonishment", "summary": "This text shows surprise with emotional restraint."},

        ("sadness", "shame"): {"title": "Heavy Self-Consciousness", "summary": "This text shows sadness mixed with shame."},
        ("sadness", "surprise"): {"title": "Sudden Disappointment", "summary": "This text shows sadness caused by something unexpected."},

        ("shame", "surprise"): {"title": "Exposed Shock", "summary": "This text shows embarrassment triggered by surprise."}
    }

    return blend_map.get(
        key,
        {
            "title": f"{primary_emotion.capitalize()} + {secondary_emotion.capitalize()}",
            "summary": f"This text shows a mix of {primary_emotion} and {secondary_emotion}."
        }
    )