export async function generateReplies(input) {
    return {
        replies: [
            {
                angle: "insightful",
                text: `Strong point. One practical extension is to test this on a narrower niche first before scaling broadly.`,
                rationale: "Adds concrete next step"
            },
            {
                angle: "witty",
                text: `This is the kind of thread that saves people three months of mistakes in three minutes.`,
                rationale: "Light social proof"
            },
            {
                angle: "contrarian_respectful",
                text: `Great framework. Counterpoint: speed can hide weak assumptions, so I'd add one falsification test before execution.`,
                rationale: "Constructive pushback"
            }
        ],
        meta: {
            source: "fallback",
            tone: input.tone ?? "professional"
        }
    };
}
