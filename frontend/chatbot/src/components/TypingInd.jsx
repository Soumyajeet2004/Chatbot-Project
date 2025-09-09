import React from 'react'

const TypingInd = () => {
    return (
        <div className="flex space-x-1 p-2 bg-gray-700 rounded-xl max-w-[60%] self-start">
            <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></span>
            <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
        </div>
    );
};

export default TypingInd ;