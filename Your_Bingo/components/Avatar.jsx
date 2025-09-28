import React from 'react';

const Avatar = ({ avatar, size = 'md' }) => {
    const sizeClasses = {
        sm: 'w-8 h-8 text-lg',
        md: 'w-12 h-12 text-2xl',
        lg: 'w-16 h-16 text-4xl',
    };
    
    return (
        <div className={`flex items-center justify-center rounded-full bg-primary/10 dark:bg-primary/20 ${sizeClasses[size]}`}>
            <span>{avatar}</span>
        </div>
    );
};

export default Avatar;
