import React, { useState, useEffect } from 'react';

interface TypingHeadingProps {
    phrases: string[];
}

const TypingHeading: React.FC<TypingHeadingProps> = ({ phrases }) => {
    const [index, setIndex] = useState(0);
    const [subIndex, setSubIndex] = useState(0);
    const [reverse, setReverse] = useState(false);

    // typing effect
    useEffect(() => {
        if (subIndex === phrases[index].length + 1 && !reverse) {
            setTimeout(() => setReverse(true), 2000);
            return;
        }

        if (subIndex === 0 && reverse) {
            setReverse(false);
            setIndex((prev) => (prev + 1) % phrases.length);
            return;
        }

        const timeout = setTimeout(() => {
            setSubIndex((prev) => prev + (reverse ? -1 : 1));
        }, reverse ? 75 : 150);

        return () => clearTimeout(timeout);
    }, [subIndex, index, reverse, phrases]);

    return (
        <h1 className="typing-heading">
            {phrases[index].substring(0, subIndex)}
            <span className="cursor">|</span>
        </h1>
    );
};

export default TypingHeading;
