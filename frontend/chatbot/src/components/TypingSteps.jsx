import React, { useEffect, useState } from "react";

const steps = [
    "🤖 Generating your response",
    "⚡ Optimizing the answer",
    "✅ Finalizing reply"
];

const TypingSteps = () => {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setStep((prev) => (prev + 1) % steps.length);
        }, 2000); // change every 2s
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="typing-steps">
            <span className="step-text">{steps[step]}</span>
            <div className="dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
            </div>
        </div>
    );
};

export default TypingSteps;
